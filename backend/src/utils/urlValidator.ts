import axios, { AxiosInstance } from 'axios';

export interface ValidationResult {
  ok: boolean;
  finalUrl?: string;
  reason: string;
  statusCode?: number;
  redirectChain?: string[];
}

export interface UrlValidatorConfig {
  whitelist: string[];
  timeout?: number;
  maxRedirects?: number;
  userAgent?: string;
}

// Default whitelist for Chilean shoe retailers
const DEFAULT_WHITELIST = [
  'nike.com',
  'adidas.com',
  'puma.com',
  'newbalance.com',
  'falabella.com',
  'ripley.cl',
  'jumbo.cl',
  'paris.cl',
  'linio.cl',
  'lifestyle.cl',
  'xtreme.cl',
  'sprinter.com.ar', // regional
  'zapatospty.com',  // regional
];

// Patterns that indicate generic/non-product pages
const GENERIC_PATTERNS = [
  /\/(home|index|search|category|categorias|buscar|results|inicio)\/?$/i,
  /\/(products|zapatillas|shoes)\/?\s*$/i,
  /\/(category|categor[ií]a)\//i,
];

class UrlValidator {
  private config: Required<UrlValidatorConfig>;
  private axiosInstance: AxiosInstance;
  private validationLog: Array<{ url: string; result: ValidationResult; timestamp: string }> = [];

  constructor(config: Partial<UrlValidatorConfig> = {}) {
    this.config = {
      whitelist: config.whitelist || DEFAULT_WHITELIST,
      timeout: config.timeout || 10000,
      maxRedirects: config.maxRedirects || 5,
      userAgent: config.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    };

    this.axiosInstance = axios.create({
      timeout: this.config.timeout,
      maxRedirects: this.config.maxRedirects,
      headers: {
        'User-Agent': this.config.userAgent,
      },
      validateStatus: () => true, // Don't throw on any status
    });
  }

  /**
   * Extract domain from URL
   */
  private extractDomain(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname || '';
    } catch {
      return '';
    }
  }

  /**
   * Check if domain matches whitelist
   */
  private isDomainWhitelisted(domain: string): boolean {
    return this.config.whitelist.some(whitelistDomain => {
      const pattern = new RegExp(`(^|\\.)${whitelistDomain.replace(/\./g, '\\.')}$`, 'i');
      return pattern.test(domain);
    });
  }

  /**
   * Check if URL is a generic page (home, search, category)
   */
  private isGenericPage(url: string): boolean {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname + urlObj.search;
      return GENERIC_PATTERNS.some(pattern => pattern.test(pathname));
    } catch {
      return false;
    }
  }

  /**
   * Check if URL looks like a product page
   * Product URLs typically have product identifiers like IDs, slugs, or product numbers
   */
  private looksLikeProductUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname.toLowerCase();
      const search = urlObj.search.toLowerCase();
      const combined = pathname + search;

      // Reject if it looks like a generic/category page
      if (this.isGenericPage(url)) {
        return false;
      }

      // Product URLs should have either:
      // - Product IDs (numbers like /p/123456 or ?id=123456)
      // - Product slugs (descriptions like /nike-air-force or /tenis-adidas)
      // - Product codes

      const hasProductId = /\/p\/\d+|[?&]id=\d+|[?&]sku=|product[?&]id=\d+/i.test(combined);
      const hasProductSlug = /\/(product|p|item|sku)\//i.test(pathname);
      const hasProductKeywords = /(tenis|zapatilla|zapato|shoe|sneaker|boot|nike|adidas|puma|newbalance|new-balance)/i.test(combined);

      return hasProductId || hasProductSlug || (hasProductKeywords && pathname.length > 5);
    } catch {
      return false;
    }
  }

  /**
   * Validate basic URL format
   */
  private validateFormat(url: string): ValidationResult | null {
    // Check empty
    if (!url || typeof url !== 'string' || url.trim() === '') {
      return {
        ok: false,
        reason: 'URL is empty',
      };
    }

    // Check for fake patterns
    if (url.includes('example.com') || url.includes('localhost') || url.includes('127.0.0.1')) {
      return {
        ok: false,
        reason: 'URL is a placeholder/example domain',
      };
    }

    if (url.startsWith('#') || url.startsWith('javascript:') || url.startsWith('data:')) {
      return {
        ok: false,
        reason: 'URL uses prohibited protocol',
      };
    }

    // Try to parse URL
    try {
      new URL(url);
    } catch {
      return {
        ok: false,
        reason: 'URL format is invalid',
      };
    }

    return null;
  }

  /**
   * Extract og:url or canonical from HTML
   */
  private extractCanonicalUrl(html: string): string | null {
    // Try canonical link
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i) ||
                          html.match(/<link\s+href="([^"]+)"\s+rel="canonical"/i);
    if (canonicalMatch?.[1]) {
      return canonicalMatch[1];
    }

    // Try og:url
    const ogUrlMatch = html.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i) ||
                      html.match(/<meta\s+content="([^"]+)"\s+property="og:url"/i);
    if (ogUrlMatch?.[1]) {
      return ogUrlMatch[1];
    }

    return null;
  }

  /**
   * Main validation method
   */
  async validate(url: string): Promise<ValidationResult> {
    try {
      // 1. Format validation
      const formatError = this.validateFormat(url);
      if (formatError) {
        this.logValidation(url, formatError);
        return formatError;
      }

      const domain = this.extractDomain(url);

      // 2. Whitelist validation
      if (!this.isDomainWhitelisted(domain)) {
        const result: ValidationResult = {
          ok: false,
          reason: `Domain '${domain}' not in whitelist`,
        };
        this.logValidation(url, result);
        return result;
      }

      // 3. Check if URL looks like a product (has product identifiers)
      const isProductUrl = this.looksLikeProductUrl(url);
      if (!isProductUrl) {
        const result: ValidationResult = {
          ok: false,
          reason: 'URL does not look like a product page',
        };
        this.logValidation(url, result);
        return result;
      }

      // 4. HTTP HEAD request to check connectivity
      try {
        const headResponse = await this.axiosInstance.head(url);
        const finalUrl = headResponse.config.url || url;
        const finalDomain = this.extractDomain(finalUrl);

        // Check if redirect went to non-whitelisted domain
        if (!this.isDomainWhitelisted(finalDomain)) {
          const result: ValidationResult = {
            ok: false,
            reason: `Redirect to non-whitelisted domain: ${finalDomain}`,
            finalUrl,
          };
          this.logValidation(url, result);
          return result;
        }

        // Accept 200, 403, 404 from whitelisted stores (may block automated requests)
        if ([200, 403, 404].includes(headResponse.status)) {
          const result: ValidationResult = {
            ok: true,
            finalUrl,
            reason: `Valid product URL (HTTP ${headResponse.status})`,
            statusCode: headResponse.status,
          };
          this.logValidation(url, result);
          return result;
        }

        // For other status codes, try GET
        try {
          const getResponse = await this.axiosInstance.get(url);
          const getFinalUrl = getResponse.config.url || url;

          if ([200, 403, 404].includes(getResponse.status)) {
            const result: ValidationResult = {
              ok: true,
              finalUrl: getFinalUrl,
              reason: `Valid product URL (HTTP ${getResponse.status})`,
              statusCode: getResponse.status,
            };
            this.logValidation(url, result);
            return result;
          }

          // Other status code
          const result: ValidationResult = {
            ok: false,
            reason: `HTTP ${getResponse.status} response`,
            statusCode: getResponse.status,
          };
          this.logValidation(url, result);
          return result;
        } catch {
          // GET also failed, use HEAD response
          const result: ValidationResult = {
            ok: false,
            reason: `HTTP ${headResponse.status} response`,
            statusCode: headResponse.status,
          };
          this.logValidation(url, result);
          return result;
        }
      } catch (httpError: any) {
        // Network error, timeout, etc.
        const result: ValidationResult = {
          ok: false,
          reason: `HTTP request failed: ${httpError.message || 'unknown error'}`,
        };
        this.logValidation(url, result);
        return result;
      }
    } catch (error: any) {
      const result: ValidationResult = {
        ok: false,
        reason: `Validation error: ${error.message || 'unknown error'}`,
      };
      this.logValidation(url, result);
      return result;
    }
  }

  /**
   * Log validation results
   */
  private logValidation(url: string, result: ValidationResult): void {
    this.validationLog.push({
      url,
      result,
      timestamp: new Date().toISOString(),
    });

    // Keep only last 1000 entries
    if (this.validationLog.length > 1000) {
      this.validationLog = this.validationLog.slice(-1000);
    }
  }

  /**
   * Get validation log for debugging
   */
  getValidationLog(): Array<{ url: string; result: ValidationResult; timestamp: string }> {
    return this.validationLog;
  }

  /**
   * Get summary of failed validations (for debugging)
   */
  getFailureSummary(): Record<string, number> {
    const summary: Record<string, number> = {};

    this.validationLog.forEach(entry => {
      if (!entry.result.ok) {
        const reason = entry.result.reason;
        summary[reason] = (summary[reason] || 0) + 1;
      }
    });

    return summary;
  }

  /**
   * Update whitelist
   */
  updateWhitelist(whitelist: string[]): void {
    this.config.whitelist = whitelist;
  }
}

// Singleton instance
let validatorInstance: UrlValidator | null = null;

export function getValidator(config?: Partial<UrlValidatorConfig>): UrlValidator {
  if (!validatorInstance || config) {
    validatorInstance = new UrlValidator(config);
  }
  return validatorInstance;
}

export default UrlValidator;
