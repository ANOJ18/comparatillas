import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedProduct {
  name: string;
  brand: string;
  model: string;
  price?: number;
  sizes?: string[];
  product_url: string;
  image_url?: string;
}

/**
 * Extract real product URL from a product page
 * Tries: canonical link -> og:url -> current URL
 */
export const extractRealProductUrl = (html: string, currentUrl: string): string => {
  const $ = cheerio.load(html);

  // Try canonical link
  const canonical = $('link[rel="canonical"]').attr('href');
  if (canonical) {
    return new URL(canonical, currentUrl).toString();
  }

  // Try og:url
  const ogUrl = $('meta[property="og:url"]').attr('content');
  if (ogUrl) {
    return new URL(ogUrl, currentUrl).toString();
  }

  // Return current URL as fallback
  return currentUrl;
};

/**
 * Extract product image from a product page
 */
export const extractProductImage = (html: string, currentUrl: string): string | undefined => {
  const $ = cheerio.load(html);

  // Try og:image
  const ogImage = $('meta[property="og:image"]').attr('content');
  if (ogImage) {
    return new URL(ogImage, currentUrl).toString();
  }

  // Try product image by class
  const productImage = $('[class*="product"] img').first().attr('src') ||
                      $('[class*="shoe"] img').first().attr('src') ||
                      $('img[alt*="product"], img[alt*="shoe"]').first().attr('src');

  if (productImage) {
    return new URL(productImage, currentUrl).toString();
  }

  return undefined;
};

/**
 * Extract available sizes from product page
 */
export const extractAvailableSizes = (html: string): string[] => {
  const $ = cheerio.load(html);
  const sizes: Set<string> = new Set();

  // Common selectors for size options
  const sizeSelectors = [
    'select[name*="size"] option',
    '[class*="size"] button',
    '[class*="size"] [class*="option"]',
    '[aria-label*="size"]',
  ];

  sizeSelectors.forEach(selector => {
    $(selector).each((_, el) => {
      const text = $(el).text().trim();
      const value = $(el).attr('value') || text;
      if (text && !text.toLowerCase().includes('select')) {
        sizes.add(value);
      }
    });
  });

  return Array.from(sizes).slice(0, 20); // Limit to 20 sizes
};

/**
 * Extract product title/name
 */
export const extractProductTitle = (html: string): string => {
  const $ = cheerio.load(html);

  // Try og:title
  const ogTitle = $('meta[property="og:title"]').attr('content');
  if (ogTitle) return ogTitle;

  // Try regular title tag
  const title = $('title').text();
  if (title) return title;

  // Try H1
  const h1 = $('h1').first().text();
  if (h1) return h1;

  return 'Product';
};

/**
 * Extract product price (common formats)
 */
export const extractProductPrice = (html: string): number | undefined => {
  const $ = cheerio.load(html);

  // Try structured data (Schema.org)
  const schemaScript = $('script[type="application/ld+json"]').first().text();
  if (schemaScript) {
    try {
      const schema = JSON.parse(schemaScript);
      if (schema.offers?.price) {
        return parseFloat(schema.offers.price);
      }
    } catch (e) {
      // Continue to next method
    }
  }

  // Try common price selectors
  const priceSelectors = [
    '[class*="price"]',
    '[class*="amount"]',
    '[data-price]',
    '[aria-label*="price"]',
  ];

  for (const selector of priceSelectors) {
    const priceText = $(selector).first().text();
    const priceMatch = priceText.match(/[\d,]+(?:\.\d{2})?/);
    if (priceMatch) {
      const price = parseFloat(priceMatch[0].replace(/,/g, ''));
      if (!isNaN(price) && price > 0) {
        return price;
      }
    }
  }

  return undefined;
};

/**
 * Fetch and scrape a product page
 */
export async function fetchProductDetails(productUrl: string): Promise<Partial<ScrapedProduct>> {
  try {
    const response = await axios.get(productUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      maxRedirects: 5,
    });

    const html = response.data;
    const finalUrl = response.request?.url || productUrl;

    return {
      product_url: extractRealProductUrl(html, finalUrl),
      name: extractProductTitle(html),
      price: extractProductPrice(html),
      sizes: extractAvailableSizes(html),
      image_url: extractProductImage(html, finalUrl),
    };
  } catch (error: any) {
    console.error(`Error fetching product details from ${productUrl}:`, error.message);
    return {
      product_url: productUrl,
    };
  }
}

/**
 * Search for a product on a store and return the direct product URL
 * This is a template - each store should implement their own search logic
 */
export async function searchProductOnStore(
  storeName: string,
  brand: string,
  model: string,
  storeSearchUrl: string
): Promise<string | null> {
  try {
    const searchTerm = `${brand} ${model}`;
    const url = new URL(storeSearchUrl);
    url.searchParams.set('q', searchTerm);

    const response = await axios.get(url.toString(), {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      maxRedirects: 3,
    });

    const $ = cheerio.load(response.data);

    // Find first product link - needs store-specific logic
    const firstProductLink = $('a[href*="product"], a[href*="/p/"], a[href*="/products/"]')
      .first()
      .attr('href');

    if (firstProductLink) {
      return new URL(firstProductLink, response.request?.url || storeSearchUrl).toString();
    }

    return null;
  } catch (error: any) {
    console.error(`Error searching product on ${storeName}:`, error.message);
    return null;
  }
}
