/**
 * SerpAPI Search Integration
 * 
 * Proporciona búsqueda de productos a través de SerpAPI usando:
 * - Google Organic Search (links reales a tiendas chilenas)
 * - Extrae: precio, imagen, tienda
 * 
 * Retorna SOLO resultados con URL verificados
 */

import axios, { AxiosInstance } from 'axios';

export interface SerpapiProduct {
  title: string;
  link: string;
  thumbnail?: string;
  image?: string;
  price?: string;
  source?: string;
  product_id?: string;
  snippet?: string;
}

export interface SerpapiResponse {
  search_parameters?: {
    q: string;
    engine: string;
    gl: string;
    hl: string;
  };
  organic_results?: SerpapiProduct[];
  error?: string;
}

export interface ParsedProduct {
  title: string;
  product_url: string;
  image_url: string;
  price_clp?: number;
  store?: string;
  source: 'serpapi_organic';
}

class SerpapiSearchService {
  private apiKey: string;
  private axiosInstance: AxiosInstance;
  private baseUrl = 'https://serpapi.com/search';

  private STORE_DOMAINS: Record<string, string> = {
    'falabella.com': 'Falabella',
    'ripley.cl': 'Ripley',
    'paris.cl': 'Paris',
    'linio.cl': 'Linio',
    'lifestyle.cl': 'Lifestyle',
    'xtreme.cl': 'Xtreme',
    'sportline.cl': 'Sportline',
    'jumbo.cl': 'Jumbo',
    'bsport.cl': 'B Sport',
    'solodeportes.cl': 'Solo Deportes',
  };

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.SERPAPI_API_KEY || '';
    console.log('[SerpapiSearchService] API Key:', this.apiKey ? '✓ SET' : '✗ NOT CONFIGURED');

    this.axiosInstance = axios.create({
      timeout: 20000,
    });
  }

  private extractDomain(url: string): string {
    try {
      const parsed = new URL(url);
      return parsed.hostname || '';
    } catch {
      return '';
    }
  }

  private mapStoreFromDomain(domain: string): string {
    for (const [storeDomain, storeName] of Object.entries(this.STORE_DOMAINS)) {
      if (domain.includes(storeDomain)) {
        return storeName;
      }
    }
    return 'Unknown';
  }

  private extractPrice(priceStr?: string): number | undefined {
    if (!priceStr) return undefined;
    
    // Limpiar: remover $, CLP, espacios, puntos y comas
    const cleaned = priceStr
      .replace(/[$CLPclp\s]/g, '')
      .replace(/\./g, '') // Remover separador de miles (punto)
      .replace(/,/g, '.'); // Convertir coma decimal a punto
    
    const parsed = parseFloat(cleaned);
    
    // Validar que sea número válido y positivo
    if (isNaN(parsed) || parsed <= 0) {
      return undefined;
    }
    
    // Si el número es muy pequeño (<1000), probablemente es decimal sin formato CLP correcto
    if (parsed < 1000) {
      return undefined;
    }
    
    return Math.floor(parsed);
  }

  private extractPriceFromText(text?: string): number | undefined {
    if (!text) return undefined;

    // Buscar patrones: $XXXXX, $XX.XXX, $XX,XXX, XXXXX CLP, etc.
    const patterns = [
      /\$[\s]?[\d.,]+/gi,           // $12.990 o $ 12990
      /[\d.,]+\s*CLP/gi,            // 12990 CLP o 12.990 CLP
      /[\d]{4,}(?:[.,][\d]{2,3})?/g // Números de 4+ dígitos
    ];

    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches) {
        for (const match of matches) {
          const price = this.extractPrice(match);
          if (price && price > 0) {
            return price;
          }
        }
      }
    }

    return undefined;
  }

  private isValidProduct(product: SerpapiProduct): boolean {
    // REQUIERE link
    if (!product.link) {
      return false;
    }
    // Un link válido es suficiente
    return true;
  }

  private parseProduct(
    product: SerpapiProduct,
    source: 'serpapi_organic'
  ): ParsedProduct | null {
    if (!this.isValidProduct(product)) {
      return null;
    }

    const title = product.title || '';
    const productUrl = product.link || '';
    const imageUrl = product.image || product.thumbnail || '';
    let priceClp: number | undefined;

    // Intentar extraer precio desde múltiples fuentes (en orden de prioridad)
    
    // 1. Primero intentar desde el campo price directo (si SerpAPI lo proporciona)
    if (product.price) {
      priceClp = this.extractPrice(product.price);
    }
    
    // 2. Si no, intentar desde el snippet (resumen del resultado)
    if (!priceClp && product.snippet) {
      priceClp = this.extractPriceFromText(product.snippet);
    }
    
    // 3. Si aún no hay precio, intentar buscar en el título
    if (!priceClp && title) {
      priceClp = this.extractPriceFromText(title);
    }

    const domain = this.extractDomain(productUrl);
    const store = this.mapStoreFromDomain(domain);

    return {
      title,
      product_url: productUrl,
      image_url: imageUrl,
      price_clp: priceClp,
      store: store !== 'Unknown' ? store : undefined,
      source,
    };
  }

  async search(
    query: string,
    country: string = 'cl'
  ): Promise<{ products: ParsedProduct[]; stats: Record<string, number> }> {
    const stats = {
      serpapi_total_requested: 0,
      serpapi_organic_found: 0,
      serpapi_organic_valid: 0,
      serpapi_organic_rejected: 0,
      total_valid: 0,
    };

    if (!this.apiKey) {
      console.error('[SerpAPI] No API key configured');
      return { products: [], stats };
    }

    const results: ParsedProduct[] = [];
    const seen = new Set<string>();

    try {
      // Primera búsqueda: "comprar chile" para obtener tiendas chilenas
      const searchQuery = `${query} comprar chile`;
      console.log(`[SerpAPI] Searching: "${searchQuery}"`);
      stats.serpapi_total_requested++;

      const response = await this.axiosInstance.get<SerpapiResponse>(this.baseUrl, {
        params: {
          api_key: this.apiKey,
          q: searchQuery,
          engine: 'google',
          gl: country,
          hl: 'es',
          location: 'Chile',
          num: 50,
        },
      });

      // Procesar resultados orgánicos
      if (response.data.organic_results && response.data.organic_results.length > 0) {
        const organicResults = response.data.organic_results;
        stats.serpapi_organic_found = organicResults.length;

        if (organicResults[0]) {
          console.log('[SerpAPI] First result:', organicResults[0].title?.substring(0, 50));
        }

        for (const item of organicResults) {
          const parsed = this.parseProduct(item, 'serpapi_organic');
          if (parsed) {
            const key = parsed.product_url;
            if (!seen.has(key)) {
              seen.add(key);
              results.push(parsed);
              stats.serpapi_organic_valid++;
              
              // Debug: log precio encontrado
              if (parsed.price_clp && parsed.price_clp > 0) {
                console.log(`[SerpAPI] ✓ Precio encontrado: ${parsed.title.substring(0, 40)} = $${parsed.price_clp}`);
              } else {
                console.log(`[SerpAPI] ✗ Sin precio: ${parsed.title.substring(0, 40)}`);
              }
            }
          } else {
            stats.serpapi_organic_rejected++;
          }
        }
      }

      // Si no hay precios encontrados, hacer una búsqueda secundaria con "precio"
      const resultsWithPrice = results.filter(r => r.price_clp && r.price_clp > 0);
      if (resultsWithPrice.length === 0) {
        console.log('[SerpAPI] No prices found in first search, trying with "precio"...');
        
        const priceSearchQuery = `${query} precio chile`;
        console.log(`[SerpAPI] Secondary search: "${priceSearchQuery}"`);
        stats.serpapi_total_requested++;

        try {
          const priceResponse = await this.axiosInstance.get<SerpapiResponse>(this.baseUrl, {
            params: {
              api_key: this.apiKey,
              q: priceSearchQuery,
              engine: 'google',
              gl: country,
              hl: 'es',
              location: 'Chile',
              num: 50,
            },
          });

          if (priceResponse.data.organic_results && priceResponse.data.organic_results.length > 0) {
            for (const item of priceResponse.data.organic_results) {
              const parsed = this.parseProduct(item, 'serpapi_organic');
              if (parsed && parsed.price_clp && parsed.price_clp > 0) {
                const key = parsed.product_url;
                if (!seen.has(key)) {
                  seen.add(key);
                  results.push(parsed);
                  console.log(`[SerpAPI] ✓ Secondary search found: ${parsed.title.substring(0, 40)} = $${parsed.price_clp}`);
                }
              }
            }
          }
        } catch (error) {
          console.log('[SerpAPI] Secondary search failed, continuing with primary results');
        }
      }

      console.log(
        `[SerpAPI] Found: ${stats.serpapi_organic_found}, Valid: ${stats.serpapi_organic_valid}`
      );

      stats.total_valid = results.length;
      return { products: results, stats };

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('[SerpAPI] API Error:', error.message);
      } else {
        console.error('[SerpAPI] Error:', error);
      }
      return { products: [], stats };
    }
  }
}

let instance: SerpapiSearchService | null = null;

export function getSerpapiService(): SerpapiSearchService {
  if (!instance) {
    instance = new SerpapiSearchService();
  }
  return instance;
}

export default SerpapiSearchService;
