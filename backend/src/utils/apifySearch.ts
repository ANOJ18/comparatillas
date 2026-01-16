/**
 * Apify Search Service
 * Cliente para consumir la Edge Function de Supabase que integra Apify
 */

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
    error?: string;
  };
}

/**
 * Busca productos usando Apify (sin depender de scraping directo)
 */
export async function searchWithApify(
  query: string,
  country: string = "CL"
): Promise<ApifySearchResponse> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase credentials not configured");
  }

  const functionUrl = `${supabaseUrl}/functions/v1/apify-search`;

  try {
    const response = await fetch(functionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify({
        query: query.trim(),
        country: country,
      }),
    });

    if (!response.ok) {
      const error = await response.json() as {
        error?: string;
        message?: string;
      };
      throw new Error(
        error.message || error.error || `HTTP ${response.status}`
      );
    }

    return await response.json() as ApifySearchResponse;
  } catch (error) {
    console.error("[Apify Search] Error:", error);
    throw error;
  }
}

/**
 * Hook React para búsqueda con Apify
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

  const search = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await searchWithApify(query);

      setResults(response.results);
      setTrendMatch(response.trend_match);
      setEmptyState(response.empty_state);

      if (response.debug?.apify_run_id) {
        console.log(`[Apify] Run ID: ${response.debug.apify_run_id}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Search failed";
      setError(message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    results,
    loading,
    error,
    trendMatch,
    emptyState,
    search,
  };
}
