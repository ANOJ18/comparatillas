/**
 * URL Validator Configuration
 * 
 * Este archivo muestra ejemplos de configuración para el validador de URLs.
 * Copiar y personalizar según necesidades.
 */

export const VALIDATOR_CONFIG = {
  // Dominios permitidos (whitelist)
  whitelist: [
    // Brands principales
    'nike.com',
    'adidas.com',
    'puma.com',
    'newbalance.com',
    
    // Retailers globales
    'amazon.com',
    'ebay.com',
    'zappos.com',
    
    // Retailers chilenos
    'falabella.com',
    'ripley.cl',
    'jumbo.cl',
    'paris.cl',
    'linio.cl',
    'lifestyle.cl',
    'xtreme.cl',
    'sportline.com.ar', // regional
    'zapatospty.com',   // regional
  ],
  
  // Timeout para requests HTTP (ms)
  timeout: 10000,
  
  // Máximo número de redirects a seguir
  maxRedirects: 5,
  
  // User-Agent personalizado
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
};

/**
 * Patrones de URLs genéricas a rechazar
 */
export const GENERIC_PAGE_PATTERNS = [
  /\/(home|index|search|category|categorias|buscar|results|inicio)\/?$/i,
  /\/(products|zapatillas|shoes|sneakers)\/?\s*$/i,
  /\/(category|categor[ií]a|subcategory)\//i,
  /\?q=|&q=|query=/i, // URLs de búsqueda
];

/**
 * Ejemplo: Agregar dominio condicional
 */
export function getValidatorWithCustomWhitelist(additionalDomains: string[]) {
  return {
    ...VALIDATOR_CONFIG,
    whitelist: [...VALIDATOR_CONFIG.whitelist, ...additionalDomains],
  };
}

/**
 * Ejemplo: Configuración por entorno
 */
export const ENVIRONMENTS = {
  development: {
    ...VALIDATOR_CONFIG,
    timeout: 5000, // Más rápido en dev
    whitelist: [
      ...VALIDATOR_CONFIG.whitelist,
      'localhost',
      '127.0.0.1',
    ],
  },
  production: {
    ...VALIDATOR_CONFIG,
    timeout: 10000,
    maxRedirects: 3, // Más restrictivo en prod
  },
};

export function getConfigForEnvironment(env: string = process.env.NODE_ENV || 'development') {
  return ENVIRONMENTS[env as keyof typeof ENVIRONMENTS] || VALIDATOR_CONFIG;
}

/**
 * Ejemplo de uso:
 * 
 * import { getValidator } from './urlValidator';
 * import { getConfigForEnvironment } from './urlValidator.config';
 * 
 * const config = getConfigForEnvironment();
 * const validator = getValidator(config);
 * 
 * const result = await validator.validate('https://www.nike.com/w/...');
 */
