/**
 * Bing Web Search API Integration
 * Discover real URLs from shopping stores using Bing as the discovery engine
 */

import axios, { AxiosInstance } from 'axios';

export interface BingSearchResult {
  url: string;
  title: string;
  snippet?: string;
}

class BingSearchService {
  private apiKey: string;
  private axiosInstance: AxiosInstance;
  private baseUrl = 'https://api.bing.microsoft.com/v7.0/search';

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.BING_SEARCH_API_KEY || '';

    this.axiosInstance = axios.create({
      timeout: 15000,
      headers: {
        'Ocp-Apim-Subscription-Key': this.apiKey,
      },
    });
  }

  /**
   * Search using Bing Web Search API
   * Returns top N URLs for a given query
   */
  async search(query: string, count: number = 10): Promise<BingSearchResult[]> {
    // If no API key, return empty
    if (!this.apiKey) {
      console.warn('[BingSearch] No API key configured');
      return [];
    }

    try {
      const response = await this.axiosInstance.get(this.baseUrl, {
        params: {
          q: query,
          count: Math.min(count, 50), // Bing max is 50
          mkt: 'es-CL', // Chile market
          answerType: 'webPages',
        },
      });

      const results: BingSearchResult[] = [];
      const webPages = response.data?.webPages?.value || [];

      for (const page of webPages) {
        results.push({
          url: page.url,
          title: page.name,
          snippet: page.snippet,
        });
      }

      return results;
    } catch (error: any) {
      console.error('[BingSearch] Error:', error.message);
      return [];
    }
  }

  /**
   * Search for a product in a specific store
   * Query format: "product_name site:store_domain"
   */
  async searchStore(
    normalizedQuery: string,
    storeDomain: string,
    count: number = 10
  ): Promise<BingSearchResult[]> {
    const query = `${normalizedQuery} site:${storeDomain}`;
    console.log(`[BingSearch] Searching: "${query}"`);
    return this.search(query, count);
  }
}

let instance: BingSearchService;

export function getBingSearchService(): BingSearchService {
  if (!instance) {
    instance = new BingSearchService();
  }
  return instance;
}

export { BingSearchService };
