import { Router, Request, Response } from 'express';
import { runQuery } from '../db/database';
import { getValidator } from '../utils/urlValidator';
import { normalizeQuery, isQuerySearchable } from '../utils/queryNormalizer';
import { matchTrend } from '../utils/trendCatalog';
import { getSearchProvider } from '../utils/searchProvider';
import { getProductMetaExtractor, extractPriceCLP } from '../utils/extractProductMeta';
import { priceAggregator } from '../utils/priceAggregator';
import { getBingSearchService } from '../utils/bingSearch';
import { getDemoProducts, getAvailableDemoQueries } from '../utils/demoData';
import { getSerpapiService } from '../utils/serpapiSearch';
import {
  parsePriceCLP,
  normalizeStore,
  pickMainProduct,
  groupOffers,
  filterValidProducts,
  createProcessedResponse,
  NormalizedProduct,
} from '../utils/dataQuality';

const router = Router();
const serpapi = getSerpapiService();
const normalizer = { normalizeQuery, isQuerySearchable };
const trendMatcher = { matchTrend };

interface SearchResult {
  store: string;
  product_title: string;
  product_url: string;
  price_clp?: number;
  price_clp_formatted?: string;
  sizes_available: string[];
  image_url?: string;
  last_checked_at: string;
  validation: {
    ok: boolean;
    reason: string;
    finalUrl?: string;
    statusCode?: number;
  };
}

interface MainProductInfo {
  title: string;
  image_url: string;
}

interface PriceRange {
  min: number;
  max: number;
  min_formatted: string;
  max_formatted: string;
}

interface SearchResponse {
  query: string;
  normalized_query?: string;
  trend_match?: {
    matched: boolean;
    brand?: string;
    model?: string;
    confidence?: string;
  };
  // NUEVA UI: producto principal + ofertas agrupadas
  main_product?: MainProductInfo;
  offers?: SearchResult[]; // Ofertas ordenadas por precio
  total_offers?: number;
  price_range?: PriceRange;
  // LEGACY: mantener para compatibilidad
  results: SearchResult[];
  empty_state: {
    show: boolean;
    message: string;
  };
  validationSummary?: {
    total: number;
    valid: number;
    invalid: number;
  };
  provider?: string;
  search_log?: Record<string, SearchLogEntry>;
}

interface SearchLogEntry {
  found: number;
  validated: number;
  valid: number;
  rejected: number;
}

/**
 * Parse sizes from comma-separated string
 */
const parseSizes = (sizeString: string | null): string[] => {
  if (!sizeString) return [];
  return sizeString
    .split(',')
    .map(s => s.trim())
    .filter(s => s.length > 0);
};

/**
 * Normalizar y procesar resultados para nueva UI
 * Aplicar: filtrado de datos reales, agrupación, ordenamiento
 */
const processResultsForUI = (
  rawResults: SearchResult[],
  query: string
): {
  main_product: MainProductInfo | null;
  offers: SearchResult[];
  total_offers: number;
  price_range: PriceRange | null;
} => {
  console.log(`[processResultsForUI] Processing ${rawResults.length} raw results`);
  
  // 1. Convertir a NormalizedProduct para usar funciones de quality
  const normalized: NormalizedProduct[] = rawResults
    .map((result, idx) => {
      // Normalizar tienda: PRIMERO desde URL, LUEGO desde nombre
      let store = normalizeStore(result.product_url);
      // Si no identificamos tienda desde URL, intentar desde el nombre
      if (store === 'Tienda') {
        store = normalizeStore(result.store);
      }
      
      const normalized = {
        title: result.product_title,
        product_url: result.product_url,
        image_url: result.image_url || '',
        price_number: result.price_clp || 0,
        store: store,
        source: 'serpapi_organic' as const,
        sizes_available: result.sizes_available || [],
      };
      console.log(`  [${idx}] ${normalized.title.substring(0, 40)} | Store: ${normalized.store} | Price: ${normalized.price_number} | Image: ${normalized.image_url ? '✓' : '✗'} | URL: ${normalized.product_url ? '✓' : '✗'}`);
      return normalized;
    });

  // 2. Filtrar: solo datos REALES (precio > 0, URLs válidas, imágenes válidas)
  const validProducts = filterValidProducts(normalized);
  console.log(`[processResultsForUI] After filtering: ${validProducts.length} valid products`);

  if (validProducts.length === 0) {
    return {
      main_product: null,
      offers: [],
      total_offers: 0,
      price_range: null,
    };
  }

  // 3. Elegir producto principal
  const mainProduct = pickMainProduct(validProducts, query);

  // 4. Agrupar y ordenar ofertas por precio
  const offers = groupOffers(validProducts);

  // 5. Construir SearchResult para ofertas
  const offersForUI: SearchResult[] = offers.map(offer => {
    const original = validProducts.find(p => p.store === offer.store);
    return {
      store: offer.store,
      product_title: mainProduct.title,
      product_url: offer.product_url,
      price_clp: offer.price_number,
      price_clp_formatted: offer.price_clp_formatted,
      sizes_available: original?.sizes_available || [],
      image_url: mainProduct.image_url,
      last_checked_at: new Date().toISOString().replace('T', ' ').split('.')[0],
      validation: {
        ok: true,
        reason: 'Real data verified',
        finalUrl: offer.product_url,
        statusCode: 200,
      },
    };
  });

  // 6. Calcular rango de precios
  const prices = offers.map(o => o.price_number).filter(p => p > 0);
  
  let priceRange: PriceRange | null = null;
  if (prices.length > 0) {
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    const formatCLP = (price: number): string => {
      if (price <= 0) return 'Precio no disponible';
      return new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        minimumFractionDigits: 0,
      }).format(price);
    };

    priceRange = {
      min: minPrice,
      max: maxPrice,
      min_formatted: formatCLP(minPrice),
      max_formatted: formatCLP(maxPrice),
    };
  }

  return {
    main_product: mainProduct,
    offers: offersForUI,
    total_offers: offersForUI.length,
    price_range: priceRange,
  };
};

/**
 * Buscar productos con MVP estricto: SOLO imágenes reales y links válidos
 * Usa SerpAPI como fuente única de datos (sin scraping directo a tiendas)
 */
async function searchMVP(
  query: string,
  country: string = 'CL',
  size?: string
): Promise<SearchResponse> {
  console.log(`\n[SerpAPI Search] Starting search for "${query}"`);

  // Detectar si SerpAPI está configurado
  const serpConfigured = !!process.env.SERPAPI_API_KEY;
  console.log(`[SerpAPI Search] Using ${serpConfigured ? 'SerpAPI' : 'Demo Data (configure SERPAPI_API_KEY for real data)'}`);

  // 1. Normalizar query
  const normalized = normalizeQuery(query, size);
  console.log(`[SerpAPI Search] Normalized: "${normalized.normalized}"`);

  if (!isQuerySearchable(normalized)) {
    console.log(`[SerpAPI Search] Query not searchable`);
    return {
      query,
      results: [],
      empty_state: {
        show: true,
        message: 'Query too short or invalid. Please search for a specific shoe model.',
      },
    };
  }

  // 2. Validar contra catálogo de tendencias
  const trendMatch = matchTrend(normalized.normalized, normalized.brand, normalized.model);
  console.log(`[SerpAPI Search] Trend match: ${trendMatch.matched}`);

  if (!trendMatch.matched) {
    return {
      query,
      results: [],
      empty_state: {
        show: true,
        message: `"${normalized.normalized}" is not in our catalog. Try Nike, Adidas, Puma, or New Balance.`,
      },
    };
  }

  // 3. Si no hay SerpAPI key, usar demo data
  if (!serpConfigured) {
    console.log(`[SerpAPI Search] No SERPAPI_API_KEY configured, using demo data`);
    const demoProducts = getDemoProducts(query);
    
    if (demoProducts.length === 0) {
      return {
        query,
        normalized_query: normalized.normalized,
        trend_match: {
          matched: trendMatch.matched,
          brand: trendMatch.product?.brand,
          model: trendMatch.product?.model,
        },
        results: [],
        empty_state: {
          show: true,
          message: `No hay datos para "${normalized.normalized}". Intenta con: ${getAvailableDemoQueries().join(', ')}`,
        },
        provider: 'demo',
      };
    }

    // Procesar demo data con las mismas reglas
    const demoResults: SearchResult[] = demoProducts.map(product => ({
      ...product,
      store: normalizeStore(product.store),
      validation: {
        ok: true,
        reason: 'Demo product (real image + real URL)',
        finalUrl: product.product_url,
        statusCode: 200,
      },
    }));

    const processed = processResultsForUI(demoResults, query);

    return {
      query,
      normalized_query: normalized.normalized,
      trend_match: {
        matched: trendMatch.matched,
        brand: trendMatch.product?.brand,
        model: trendMatch.product?.model,
      },
      main_product: processed.main_product || undefined,
      offers: processed.offers.length > 0 ? processed.offers : undefined,
      total_offers: processed.total_offers,
      price_range: processed.price_range || undefined,
      results: processed.offers.length > 0 ? processed.offers : demoResults,
      empty_state: {
        show: processed.offers.length === 0,
        message: '',
      },
      validationSummary: {
        total: demoResults.length,
        valid: processed.total_offers,
        invalid: 0,
      },
      provider: 'demo',
    };
  }

  // 4. Usar SerpAPI para búsqueda
  const serpapi = getSerpapiService();
  const countryCode = country.toLowerCase() === 'cl' ? 'cl' : country.toLowerCase();
  
  console.log(`[SerpAPI Search] Calling SerpAPI for "${normalized.normalized}" (country: ${countryCode})`);
  const { products, stats } = await serpapi.search(normalized.normalized, countryCode);

  console.log(`[SerpAPI Search] SerpAPI stats:`, stats);

  // 5. Convertir productos de SerpAPI a SearchResult
  const results: SearchResult[] = products.map(product => {
    // Normalizar tienda: PRIMERO desde URL del producto, LUEGO desde campo store
    let store = normalizeStore(product.product_url);
    if (store === 'Tienda') {
      store = normalizeStore(product.store);
    }
    
    // Parsear precio con la función de utilidad
    const priceNumber = product.price_clp || 0;
    
    return {
      store: store,
      product_title: product.title,
      product_url: product.product_url,
      price_clp: priceNumber > 0 ? priceNumber : undefined,
      sizes_available: [],
      image_url: product.image_url,
      last_checked_at: new Date().toISOString().replace('T', ' ').split('.')[0],
      validation: {
        ok: true,
        reason: `Real data from ${product.source}`,
        finalUrl: product.product_url,
        statusCode: 200,
      },
    };
  });

  // 6. Procesar para nueva UI (agrupar, filtrar, ordenar)
  const processed = processResultsForUI(results, query);

  const response: SearchResponse = {
    query,
    normalized_query: normalized.normalized,
    trend_match: {
      matched: trendMatch.matched,
      brand: trendMatch.product?.brand,
      model: trendMatch.product?.model,
    },
    // Nueva UI
    main_product: processed.main_product || undefined,
    offers: processed.offers.length > 0 ? processed.offers : undefined,
    total_offers: processed.total_offers,
    price_range: processed.price_range || undefined,
    // Legacy
    results: processed.offers.length > 0 ? processed.offers : results,
    empty_state: {
      show: processed.offers.length === 0,
      message:
        processed.offers.length === 0
          ? `No encontramos resultados verificados para "${normalized.normalized}". Intenta con otra búsqueda.`
          : '',
    },
    validationSummary: {
      total: stats.serpapi_shopping_found + stats.serpapi_organic_found,
      valid: processed.total_offers,
      invalid: stats.serpapi_shopping_rejected + stats.serpapi_organic_rejected,
    },
    provider: 'serpapi',
    search_log: {
      serpapi_shopping: {
        found: stats.serpapi_shopping_found,
        validated: stats.serpapi_shopping_found,
        valid: stats.serpapi_shopping_valid,
        rejected: stats.serpapi_shopping_rejected,
      },
      serpapi_organic: {
        found: stats.serpapi_organic_found,
        validated: stats.serpapi_organic_found,
        valid: stats.serpapi_organic_valid,
        rejected: stats.serpapi_organic_rejected,
      },
    },
  };

  console.log(`[SerpAPI Search] Processing complete: ${processed.total_offers} valid offers`);

  console.log(
    `\n[SerpAPI Search] Complete: ${results.length} results returned`
  );

  return response;
}

/**
 * GET /api/search - Main search endpoint (SerpAPI provider)
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const { q, country = 'CL', size } = req.query;

    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Search query required' });
    }

    console.log(`[Search] q="${q}", provider=SerpAPI`);

    const response = await searchMVP(
      q,
      typeof country === 'string' ? country : 'CL',
      typeof size === 'string' ? size : undefined
    );

    res.json(response);
  } catch (error: any) {
    console.error('[Search] Fatal error:', error);
    res.status(500).json({
      error: 'Search failed',
      results: [],
      empty_state: {
        show: true,
        message: 'An error occurred during search. Please try again.',
      },
    });
  }
});

export default router;
