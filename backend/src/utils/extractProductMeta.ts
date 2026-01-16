/**
 * Extract Product Meta: Extrae metadatos de páginas de productos
 * Soporta: JSON-LD, Open Graph, Canonical URLs, precios
 */

import axios, { AxiosInstance } from 'axios';
import * as cheerio from 'cheerio';

export interface ProductMeta {
  title?: string;
  image?: string;
  price?: number;
  currency?: string;
  canonicalUrl?: string;
  description?: string;
  availability?: string;
  sizes?: string[];
  brand?: string;
  sku?: string;
}

class ProductMetaExtractor {
  private axiosInstance: AxiosInstance;

  constructor(timeout: number = 10000) {
    this.axiosInstance = axios.create({
      timeout,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      validateStatus: () => true,
    });
  }

  /**
   * Extraer metadatos de una URL
   */
  async extract(url: string): Promise<ProductMeta> {
    try {
      const response = await this.axiosInstance.get(url);

      // Aceptar 200, 403, 404 como válidos (403/404 = tienda bloqueó pero URL existe)
      if (![200, 403, 404].includes(response.status)) {
        console.warn(`[ProductMeta] Invalid status for ${url}: ${response.status}`);
        return {};
      }

      // Si no hay HTML content, retornar vacío
      if (!response.data || typeof response.data !== 'string') {
        console.warn(`[ProductMeta] No HTML content for ${url}`);
        return {};
      }

      const html = response.data;
      const $ = cheerio.load(html);

      const meta: ProductMeta = {};

      // 1. Extraer canonical URL
      meta.canonicalUrl = this.extractCanonical($);

      // 2. Extraer Open Graph tags
      const ogMeta = this.extractOpenGraph($);
      meta.title = ogMeta.title;
      meta.image = ogMeta.image;
      meta.description = ogMeta.description;

      // 3. Extraer JSON-LD (schema.org)
      const jsonLd = this.extractJsonLD($);
      if (jsonLd) {
        meta.title = meta.title || jsonLd.title;
        meta.image = meta.image || jsonLd.image;
        meta.price = jsonLd.price;
        meta.currency = jsonLd.currency;
        meta.availability = jsonLd.availability;
        meta.brand = jsonLd.brand;
        meta.sku = jsonLd.sku;
      }

      // 4. Extraer otros meta tags
      meta.description =
        meta.description ||
        this.extractMetaTag($, 'description') ||
        this.extractMetaTag($, 'twitter:description');

      // 5. Extraer tallas (si están disponibles en la página)
      meta.sizes = this.extractSizes($);

      return meta;
    } catch (error: any) {
      console.error(`[ProductMeta] Error extracting from ${url}:`, error.message);
      return {};
    }
  }

  /**
   * Extraer URL canónica
   */
  private extractCanonical($: cheerio.CheerioAPI): string | undefined {
    const canonical = $('link[rel="canonical"]').attr('href');
    return canonical || undefined;
  }

  /**
   * Extraer Open Graph tags
   */
  private extractOpenGraph(
    $: cheerio.CheerioAPI
  ): { title?: string; image?: string; description?: string } {
    return {
      title:
        $('meta[property="og:title"]').attr('content') ||
        $('meta[name="og:title"]').attr('content'),
      image:
        $('meta[property="og:image"]').attr('content') ||
        $('meta[name="og:image"]').attr('content'),
      description:
        $('meta[property="og:description"]').attr('content') ||
        $('meta[name="og:description"]').attr('content'),
    };
  }

  /**
   * Extraer JSON-LD (schema.org)
   */
  private extractJsonLD($: cheerio.CheerioAPI): Partial<ProductMeta> | null {
    try {
      const scripts = $('script[type="application/ld+json"]');

      for (const script of scripts) {
        const content = $(script).html();
        if (!content) continue;

        try {
          const json = JSON.parse(content);

          // Buscar Product type (puede estar anidado)
          const product = this.findProduct(json);
          if (product) {
            return this.parseProduct(product);
          }
        } catch (e) {
          // Continue si el JSON no es válido
        }
      }

      return null;
    } catch {
      return null;
    }
  }

  /**
   * Buscar objeto Product en JSON-LD (recursivamente)
   */
  private findProduct(obj: any): any {
    if (!obj) return null;

    if (
      obj['@type'] === 'Product' ||
      (Array.isArray(obj['@type']) && obj['@type'].includes('Product'))
    ) {
      return obj;
    }

    // Buscar en propiedades
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'object') {
        const result = this.findProduct(obj[key]);
        if (result) return result;
      }
    }

    return null;
  }

  /**
   * Parsear objeto Product de JSON-LD
   */
  private parseProduct(product: any): Partial<ProductMeta> {
    const meta: Partial<ProductMeta> = {};

    // Title
    meta.title = product.name;

    // Image (puede ser string o array)
    if (product.image) {
      if (Array.isArray(product.image)) {
        meta.image = product.image[0];
      } else {
        meta.image = product.image;
      }
    }

    // Price y currency (en offers)
    if (product.offers) {
      const offer = Array.isArray(product.offers) ? product.offers[0] : product.offers;

      if (offer.price) {
        meta.price = parseFloat(offer.price);
      }
      meta.currency = offer.priceCurrency;
      meta.availability = offer.availability;
    }

    // Brand
    if (product.brand) {
      meta.brand = product.brand.name || product.brand;
    }

    // SKU
    meta.sku = product.sku;

    // Description
    meta.description = product.description;

    return meta;
  }

  /**
   * Extraer meta tag genérico
   */
  private extractMetaTag($: cheerio.CheerioAPI, name: string): string | undefined {
    const value =
      $(`meta[name="${name}"]`).attr('content') ||
      $(`meta[property="${name}"]`).attr('content');
    return value || undefined;
  }

  /**
   * Extraer tallas disponibles
   * Busca en selectores comunes
   */
  private extractSizes($: cheerio.CheerioAPI): string[] {
    const sizes: string[] = [];

    // Buscar en select options con atributos comunes
    const sizeSelectors = [
      'select[name*="size"] option:not(:disabled)',
      'select[class*="size"] option:not(:disabled)',
      'select[id*="size"] option:not(:disabled)',
      'button[data-size]',
      'div[data-size]',
    ];

    for (const selector of sizeSelectors) {
      $(selector).each((_, el) => {
        const text = $(el).text().trim();
        const dataSize = $(el).attr('data-size');

        if (dataSize) {
          sizes.push(dataSize);
        } else if (text && !text.toLowerCase().includes('select') && text.length < 10) {
          sizes.push(text);
        }
      });
    }

    // Remover duplicados
    return [...new Set(sizes)];
  }
}

// Singleton
let instance: ProductMetaExtractor | null = null;

export function getProductMetaExtractor(timeout?: number): ProductMetaExtractor {
  if (!instance) {
    instance = new ProductMetaExtractor(timeout);
  }
  return instance;
}

export function createProductMetaExtractor(timeout?: number): ProductMetaExtractor {
  return new ProductMetaExtractor(timeout);
}

/**
 * Extraer precio CLP de metadatos
 * Asume que si currency es CLP o no está especificado, es CLP
 */
export function extractPriceCLP(meta: ProductMeta): number | undefined {
  if (!meta.price) return undefined;

  // Si currency es CLP o no especificado, es directo
  if (!meta.currency || meta.currency === 'CLP') {
    return Math.round(meta.price);
  }

  // Si es USD, convertir aproximadamente (1 USD ~ 850 CLP)
  if (meta.currency === 'USD') {
    return Math.round(meta.price * 850);
  }

  return undefined;
}
