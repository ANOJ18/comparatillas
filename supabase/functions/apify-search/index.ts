import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

// Tipos de respuesta
interface ApifyDatasetItem {
  productName?: string;
  productTitle?: string;
  title?: string;
  url?: string;
  productUrl?: string;
  price?: number | string;
  priceCLP?: number | string;
  image?: string;
  imageUrl?: string;
  image_url?: string;
  storeName?: string;
  store?: string;
  availability?: boolean;
  [key: string]: unknown;
}

interface SearchResult {
  store: string;
  product_title: string;
  product_url: string;
  image_url?: string;
  price_clp?: number;
  currency: string;
  last_checked_at: string;
}

interface ApiResponse {
  query: string;
  trend_match: boolean;
  trend_product?: {
    brand: string;
    model: string;
  };
  results: SearchResult[];
  empty_state: {
    show: boolean;
    message: string;
  };
  debug?: {
    apify_run_id?: string;
    items_fetched?: number;
    error?: string;
  };
}

// Trend Catalog simplificado (validación básica)
const TREND_BRANDS = [
  "Nike",
  "Adidas",
  "Puma",
  "New Balance",
  "Converse",
  "Vans",
  "Timberland",
  "Reebok",
];

const TREND_KEYWORDS = [
  "air force",
  "air max",
  "jordan",
  "stan smith",
  "ultraboost",
  "nmd",
  "react",
  "infinityrun",
  "galaxy",
  "boost",
  "copa",
  "future",
  "superga",
];

// Dominios whitelist de tiendas chilenas
const STORE_WHITELIST: Record<string, string> = {
  "falabella.com": "Falabella",
  "ripley.cl": "Ripley",
  "paris.cl": "Paris",
  "linio.cl": "Linio",
  "lifestyle.cl": "Lifestyle",
  "xtreme.cl": "Xtreme",
  "sportline.cl": "Sportline",
  "jumbo.cl": "Jumbo",
};

/**
 * Valida si el query coincide con catálogo de tendencias
 */
function validateAgainstTrendCatalog(query: string): boolean {
  const lowerQuery = query.toLowerCase();

  // Verificar si contiene una marca conocida
  const hasBrand = TREND_BRANDS.some((brand) =>
    lowerQuery.includes(brand.toLowerCase())
  );

  // Verificar si contiene keyword de modelo
  const hasModel = TREND_KEYWORDS.some((keyword) =>
    lowerQuery.includes(keyword.toLowerCase())
  );

  return hasBrand || hasModel;
}

/**
 * Extrae el dominio de una URL
 */
function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return null;
  }
}

/**
 * Mapea dominio a nombre de tienda
 */
function mapStoreFromUrl(url: string): string | null {
  const domain = extractDomain(url);
  if (!domain) return null;

  for (const [storeDomain, storeName] of Object.entries(STORE_WHITELIST)) {
    if (domain.includes(storeDomain) || storeDomain.includes(domain)) {
      return storeName;
    }
  }

  return null;
}

/**
 * Obtiene items del dataset con polling y timeout
 */
async function fetchDatasetItems(
  runId: string,
  maxAttempts: number = 15,
  delayMs: number = 2000
): Promise<ApifyDatasetItem[]> {
  const apifyToken = Deno.env.get("APIFY_TOKEN");
  if (!apifyToken) {
    throw new Error("APIFY_TOKEN not configured");
  }

  const datasetUrl = `https://api.apify.com/v2/datasets/${runId}`;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(`${datasetUrl}`, {
        headers: {
          Authorization: `Bearer ${apifyToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Dataset fetch failed: ${response.statusText}`);
      }

      const dataset = await response.json() as { itemCount?: number };

      if (dataset.itemCount && dataset.itemCount > 0) {
        // Dataset tiene items, ahora obtenerlos
        const itemsResponse = await fetch(
          `${datasetUrl}/items?format=json`,
          {
            headers: {
              Authorization: `Bearer ${apifyToken}`,
            },
          }
        );

        if (!itemsResponse.ok) {
          throw new Error(`Items fetch failed: ${itemsResponse.statusText}`);
        }

        return await itemsResponse.json() as ApifyDatasetItem[];
      }

      // Esperar y reintentar
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    } catch (error) {
      console.error(`[fetchDatasetItems] Attempt ${attempt + 1} failed:`, error);
      if (attempt === maxAttempts - 1) {
        throw error;
      }
    }
  }

  return [];
}

/**
 * Extrae precio en CLP
 */
function extractPrice(item: ApifyDatasetItem): number | undefined {
  const price =
    item.priceCLP ||
    item.price_clp ||
    item.price ||
    item.priceClp;

  if (!price) return undefined;

  if (typeof price === "string") {
    const cleaned = price.replace(/[^0-9]/g, "");
    const num = parseInt(cleaned);
    return isNaN(num) ? undefined : num;
  }

  return typeof price === "number" ? price : undefined;
}

/**
 * Mapea item del dataset a SearchResult
 */
function mapItemToResult(item: ApifyDatasetItem): SearchResult | null {
  const url = item.url || item.productUrl;
  const title = item.productTitle || item.productName || item.title;
  const image = item.image_url || item.imageUrl || item.image;

  // Solo incluir si tiene URL
  if (!url) return null;

  const store = mapStoreFromUrl(url);
  if (!store) return null; // No es de tienda whitelistada

  if (!title) return null; // Sin título no tiene sentido

  return {
    store,
    product_title: title.toString(),
    product_url: url.toString(),
    image_url: image ? image.toString() : undefined,
    price_clp: extractPrice(item),
    currency: "CLP",
    last_checked_at: new Date().toISOString(),
  };
}

/**
 * Llama a Apify Actor
 */
async function callApifyActor(
  query: string,
  country: string = "CL"
): Promise<{ runId: string; datasetId: string }> {
  const actorId = Deno.env.get("APIFY_ACTOR_ID");
  const apifyToken = Deno.env.get("APIFY_TOKEN");

  if (!actorId || !apifyToken) {
    throw new Error("APIFY_ACTOR_ID or APIFY_TOKEN not configured");
  }

  const storeDomains = Object.keys(STORE_WHITELIST)
    .map((domain) => domain.split(".")[0])
    .filter((d) => d.length > 0);

  const input = {
    searchQuery: query,
    country: country,
    storeDomains: storeDomains,
    maxResults: 20,
  };

  const response = await fetch(
    `https://api.apify.com/v2/acts/${actorId}/runs`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apifyToken}`,
      },
      body: JSON.stringify({ input }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Apify API error (${response.status}): ${error}`
    );
  }

  const run = await response.json() as { id?: string; datasetId?: string };
  if (!run.id) throw new Error("No runId returned from Apify");

  return {
    runId: run.id,
    datasetId: run.datasetId || run.id,
  };
}

serve(async (req) => {
  // Manejar CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { query, country = "CL" } = await req.json() as {
      query?: string;
      country?: string;
    };

    if (!query || query.trim().length === 0) {
      return new Response(
        JSON.stringify({
          error: "Missing or empty query parameter",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const trimmedQuery = query.trim();

    // 1. Validar contra catálogo de tendencias
    const isTrendMatch = validateAgainstTrendCatalog(trimmedQuery);

    const response: ApiResponse = {
      query: trimmedQuery,
      trend_match: isTrendMatch,
      results: [],
      empty_state: {
        show: !isTrendMatch,
        message: isTrendMatch
          ? ""
          : "Este modelo no está en nuestro catálogo de tendencias. Busca modelos populares como Air Force, Stan Smith, Ultraboost, etc.",
      },
    };

    if (!isTrendMatch) {
      return new Response(JSON.stringify(response), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Llamar a Apify Actor
    const { runId, datasetId } = await callApifyActor(trimmedQuery, country);
    console.log(`[Apify] Run started: ${runId}`);

    // 3. Obtener items del dataset con polling
    const items = await fetchDatasetItems(datasetId);
    console.log(`[Apify] Dataset items fetched: ${items.length}`);

    // 4. Mapear items a SearchResult
    const results = items
      .map((item) => mapItemToResult(item))
      .filter((result) => result !== null) as SearchResult[];

    response.results = results;
    response.empty_state.show = results.length === 0;
    response.empty_state.message =
      results.length === 0
        ? "No encontramos este modelo en las tiendas participantes."
        : "";

    response.debug = {
      apify_run_id: runId,
      items_fetched: items.length,
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[apify-search] Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";

    return new Response(
      JSON.stringify({
        error: "Search failed",
        message: message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
