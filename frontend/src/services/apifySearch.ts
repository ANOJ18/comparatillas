/**
 * Apify Search Integration para Frontend
 * Reemplaza las búsquedas directas con Apify via Edge Function
 */

import axios from "axios";

export interface SearchResult {
  store: string;
  product_title: string;
  product_url: string;
  image_url?: string;
  price_clp?: number;
  currency: string;
  last_checked_at: string;
}

export interface ApifySearchResponse {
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
  };
}

/**
 * Busca productos usando Apify via Supabase Edge Function
 * Reemplaza a: searchMVP, searchProducts, etc.
 */
export async function searchWithApify(
  query: string,
  country: string = "CL"
): Promise<ApifySearchResponse> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Fallback a API local si Supabase no está configurado
    console.warn(
      "[Apify] Supabase not configured, using local API endpoint"
    );
    return searchLocalApi(query, country);
  }

  const functionUrl = `${supabaseUrl}/functions/v1/apify-search`;

  try {
    console.log(`[Apify] Searching for: "${query}"`);
    
    const response = await axios.post<ApifySearchResponse>(
      functionUrl,
      {
        query: query.trim(),
        country: country,
      },
      {
        headers: {
          Authorization: `Bearer ${supabaseAnonKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log(
      `[Apify] Found ${response.data.results.length} results`,
      response.data.debug
    );

    return response.data;
  } catch (error) {
    console.error("[Apify Search] Error:", error);

    // Fallback a API local en caso de error
    return searchLocalApi(query, country);
  }
}

/**
 * Fallback a API local (útil en desarrollo)
 */
async function searchLocalApi(
  query: string,
  country: string = "CL"
): Promise<ApifySearchResponse> {
  try {
    const response = await axios.get<ApifySearchResponse>("/api/search", {
      params: { q: query, country },
    });
    return response.data;
  } catch (error) {
    console.error("[Local Search API] Error:", error);

    // Retornar empty state honesto
    return {
      query,
      trend_match: false,
      results: [],
      empty_state: {
        show: true,
        message: "No se pudo conectar con el servidor. Intenta más tarde.",
      },
    };
  }
}

/**
 * Hook React para búsqueda con Apify
 * 
 * Uso:
 * const { results, loading, search, emptyState } = useApifySearch();
 * 
 * const handleSearch = (query) => {
 *   search(query);
 * };
 */
export function useApifySearch() {
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [trendMatch, setTrendMatch] = React.useState(false);
  const [emptyState, setEmptyState] = React.useState({
    show: false,
    message: "",
  });
  const [lastQuery, setLastQuery] = React.useState("");

  const search = React.useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setError(null);
      setEmptyState({ show: false, message: "" });
      return;
    }

    setLoading(true);
    setError(null);
    setLastQuery(query);

    try {
      const response = await searchWithApify(query);

      setResults(response.results);
      setTrendMatch(response.trend_match);
      setEmptyState(response.empty_state);

      if (response.debug?.apify_run_id) {
        console.log(
          `[Apify] Run ID: ${response.debug.apify_run_id} (${response.debug.items_fetched} items)`
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Search failed";
      setError(message);
      setResults([]);
      setEmptyState({
        show: true,
        message: "Ocurrió un error en la búsqueda. Intenta de nuevo.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    results,
    loading,
    error,
    trendMatch,
    emptyState,
    lastQuery,
    search,
  };
}

/**
 * Helper para renderizar resultados
 */
export function renderSearchResults(response: ApifySearchResponse) {
  if (response.empty_state.show) {
    return {
      showEmptyState: true,
      message: response.empty_state.message,
      results: [],
    };
  }

  return {
    showEmptyState: false,
    message: "",
    results: response.results.map((result) => ({
      store: result.store,
      title: result.product_title,
      url: result.product_url,
      image: result.image_url,
      price: result.price_clp,
      currency: result.currency,
      updated: new Date(result.last_checked_at).toLocaleString("es-CL"),
      shouldShowImage: !!result.image_url,
      shouldShowPrice: result.price_clp !== undefined,
      shouldShowCTA: !!result.product_url,
    })),
  };
}
