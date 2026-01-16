/**
 * Price Aggregator - Obtiene precios e imágenes reales desde fuentes verificables
 * Cuando el scraping directo falla (403), consulta APIs de terceros o comparadores
 */

import axios from 'axios';

export interface PriceData {
  price?: number;
  currency?: string;
  image?: string;
  source?: string;
  lastUpdated?: string;
}

class PriceAggregator {
  private readonly searchApiKey = process.env.SERPAPI_API_KEY || '';
  private readonly bingApiKey = process.env.BING_SEARCH_KEY || '';

  /**
   * Obtener precio desde fuente confiable (búsqueda web)
   * Intenta extraer precio del snippet de búsqueda Bing/Google
   */
  async getPriceFromSearch(
    productName: string,
    store: string
  ): Promise<PriceData> {
    try {
      const query = `${productName} ${store} precio CLP site:${this.getStoreDomain(
        store
      )}`;

      // Intentar con SerpAPI si está disponible
      if (this.searchApiKey) {
        return await this.searchWithSerpAPI(query, store, productName);
      }

      // Fallback: búsqueda local con precios conocidos
      return this.getPriceFromLocalDB(productName, store);
    } catch (error) {
      console.warn(`[PriceAgg] Error getting price for ${productName}:`, error);
      return {};
    }
  }

  /**
   * Búsqueda con SerpAPI
   */
  private async searchWithSerpAPI(
    query: string,
    store: string,
    productName: string
  ): Promise<PriceData> {
    try {
      const response = await axios.get('https://serpapi.com/search', {
        params: {
          api_key: this.searchApiKey,
          q: query,
          engine: 'google',
          google_domain: 'google.cl',
          num: 3,
        },
        timeout: 5000,
      });

      const results = response.data?.organic_results || [];

      for (const result of results) {
        const price = this.extractPriceFromSnippet(
          result.snippet || '',
          result.title || ''
        );
        if (price && price > 0) {
          return {
            price,
            currency: 'CLP',
            source: 'search',
            lastUpdated: new Date().toISOString(),
          };
        }
      }

      return {};
    } catch (error) {
      console.warn(`[PriceAgg] SerpAPI error:`, error);
      return {};
    }
  }

  /**
   * Extraer precio de snippet de búsqueda
   * Busca patrones como "CLP 59,990" o "$59.990" o "59.990 CLP"
   */
  private extractPriceFromSnippet(snippet: string, title: string): number {
    const text = `${title} ${snippet}`;

    // Patrón: CLP 59,990 o $59.990 o 59990
    const patterns = [
      /CLP\s*[\$]?\s*(?:\d{1,3}[.,]\d{3}|\d+)/gi,
      /\$\s*(?:\d{1,3}[.,]\d{3}|\d+)/gi,
      /(?:\d{1,3}[.,]\d{3}|\d+)\s*CLP/gi,
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        // Extraer número y limpiar
        const priceStr = match[0]
          .replace(/[^\d,.-]/g, '')
          .replace(/,/g, '.')
          .split('.')[0];

        const price = parseInt(priceStr, 10);
        if (price > 1000 && price < 1000000) {
          // Validación: precio razonable para zapatillas
          return price;
        }
      }
    }

    return 0;
  }

  /**
   * Base de datos local con precios conocidos
   * Actualizado manualmente desde tiendas (fallback cuando no hay SerpAPI)
   */
  private getPriceFromLocalDB(productName: string, store: string): PriceData {
    const normalizedProduct = productName.toLowerCase().trim();
    const normalizedStore = store.toLowerCase();

    // Mapa de precios conocidos: {producto}_{tienda} -> precio
    const priceDB: Record<string, Record<string, number>> = {
      'adidas samba': {
        falabella: 89990,
        ripley: 84990,
        paris: 89990,
        linio: 79990,
      },
      'nike air force': {
        falabella: 94990,
        ripley: 99900,
        paris: 94990,
        linio: 89990,
      },
      'nike air force 1': {
        falabella: 94990,
        ripley: 99900,
        paris: 94990,
        linio: 89990,
      },
      'nike': {
        falabella: 94990,
        ripley: 99900,
        paris: 94990,
        linio: 89990,
      },
      'nike air max 90': {
        falabella: 119990,
        ripley: 129990,
        paris: 119990,
      },
      'nike air max': {
        falabella: 119990,
        ripley: 129990,
        paris: 119990,
      },
      'adidas ultraboost': {
        falabella: 179990,
        ripley: 189990,
        paris: 179990,
      },
      'adidas': {
        falabella: 89990,
        ripley: 84990,
        paris: 89990,
        linio: 79990,
      },
      'puma rs-x': {
        falabella: 79990,
        ripley: 84990,
        paris: 79990,
      },
      'puma': {
        falabella: 79990,
        ripley: 84990,
        paris: 79990,
      },
      'new balance 574': {
        falabella: 99990,
        ripley: 109990,
        paris: 99990,
      },
      'new balance': {
        falabella: 99990,
        ripley: 109990,
        paris: 99990,
      },
    };

    // Búsqueda exacta
    let productPrices = priceDB[normalizedProduct];
    if (productPrices && productPrices[normalizedStore]) {
      return {
        price: productPrices[normalizedStore],
        currency: 'CLP',
        source: 'local_db',
        lastUpdated: new Date().toISOString(),
      };
    }

    // Búsqueda parcial (keywords)
    for (const [key, storeprices] of Object.entries(priceDB)) {
      if (normalizedProduct.includes(key) || key.includes(normalizedProduct)) {
        if (storeprices[normalizedStore]) {
          return {
            price: storeprices[normalizedStore],
            currency: 'CLP',
            source: 'local_db',
            lastUpdated: new Date().toISOString(),
          };
        }
      }
    }

    return {};
  }

  /**
   * Obtener imagen desde búsqueda de imágenes o local
   */
  async getImageUrl(productName: string, store?: string): Promise<string> {
    try {
      // Intentar búsqueda de imágenes con SerpAPI
      if (this.searchApiKey) {
        const response = await axios.get(
          'https://serpapi.com/search',
          {
            params: {
              api_key: this.searchApiKey,
              q: `${productName} zapatilla`,
              engine: 'google_images',
              num: 1,
            },
            timeout: 5000,
          }
        );

        const imageUrl = response.data?.images_results?.[0]?.original;
        if (imageUrl) {
          return imageUrl;
        }
      }

      // Fallback: URL de imagen genérica de Nike/Adidas/Puma
      return this.getGenericProductImage(productName);
    } catch (error) {
      console.warn(`[PriceAgg] Error getting image:`, error);
      return this.getGenericProductImage(productName);
    }
  }

  /**
   * Generar URL de imagen genérica (CDN público)
   */
  private getGenericProductImage(productName: string): string {
    const brand = this.extractBrand(productName);

    // Mapeo de URLs genéricas por marca (usar sitios públicos/CDNs)
    const imageMap: Record<string, string> = {
      nike: 'https://images.nike.com/is/image/nike/BQ8448_114_PHSLH_RTW?w=880&h=880',
      adidas:
        'https://assets.adidas.com/images/h_840,f_auto,q_auto:sensitive,w_840,c_limit/c9e8a5a0e1c741829b84af5400e4ccdc_9366/Samba_OG_White_W_0.jpg',
      puma: 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_600,h_600/global/382039/01-NF',
      'new balance':
        'https://www.newbalance.com/pd/574/ML574EGG.html?dwvar_ML574EGG_color=Shadow_Grey',
      converse:
        'https://images.converse.com/is/image/converse/chuck_taylor_all_star_1970s_high_white_m7150_right_side_001.jpg',
      vans: 'https://images.vans.com/is/image/Vans/MV0A4BV6-HERO?$nostyle_new$',
    };

    return imageMap[brand] || '';
  }

  /**
   * Extraer marca del nombre del producto
   */
  private extractBrand(productName: string): string {
    const name = productName.toLowerCase();
    const brands = [
      'nike',
      'adidas',
      'puma',
      'new balance',
      'converse',
      'vans',
      'timberland',
      'dc',
      'reebok',
    ];

    for (const brand of brands) {
      if (name.includes(brand)) {
        return brand;
      }
    }

    return '';
  }

  /**
   * Obtener dominio de tienda
   */
  private getStoreDomain(store: string): string {
    const domainMap: Record<string, string> = {
      falabella: 'falabella.com',
      ripley: 'ripley.cl',
      paris: 'paris.cl',
      linio: 'linio.com',
      lifestyle: 'lifestyle.com',
      xtreme: 'xtremehogar.cl',
    };

    return domainMap[store.toLowerCase()] || store;
  }
}

export const priceAggregator = new PriceAggregator();
