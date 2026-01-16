/**
 * Query Normalizer: Convierte queries de usuario en búsquedas estructuradas
 * Extrae marca, modelo, género, talla del input
 */

export interface NormalizedQuery {
  original: string;
  normalized: string;
  brand?: string;
  model?: string;
  gender?: 'mens' | 'womens' | 'unisex' | null;
  size?: string | null;
  isValid: boolean;
  reason?: string;
}

// Marcas conocidas de zapatillas
const KNOWN_BRANDS = [
  'nike',
  'adidas',
  'puma',
  'newbalance',
  'new-balance',
  'nb',
  'converse',
  'vans',
  'timberland',
  'dc',
  'skechers',
  'asics',
  'mizuno',
  'fila',
  'reebok',
  'lacoste',
  'saucony',
  'merrell',
  'salomon',
  'columbia',
];

// Palabras genéricas de género
const GENDER_KEYWORDS = {
  mens: ['men', 'hombre', 'men\'s', 'mens'],
  womens: ['women', 'mujer', 'woman', 'women\'s', 'womens', 'ladies'],
};

// Patrones de talla (EU, US, etc.)
const SIZE_PATTERN = /\b(\d{1,2}(?:\.\d)?\s*(?:eu|us|uk)?|x[sl]|xs|s|m|l|xl|xxl)\b/gi;

// Palabras a ignorar
const STOP_WORDS = [
  'zapatilla', 'zapatillas', 'zapato', 'zapatos',
  'tenis', 'tennis',
  'shoe', 'shoes',
  'sneaker', 'sneakers',
  'boot', 'boots',
  'calcetín', 'calcetines',
  'sock', 'socks',
  'precio', 'precio',
  'online', 'en', 'de', 'la', 'el', 'los', 'las', 'con', 'por', 'para',
  'the', 'and', 'a', 'an', 'or', 'is', 'at', 'to', 'in', 'on',
];

/**
 * Detectar marca en la query
 */
function detectBrand(query: string): string | null {
  const lowerQuery = query.toLowerCase();
  
  for (const brand of KNOWN_BRANDS) {
    if (lowerQuery.includes(brand)) {
      return brand.replace('-', ' ').toLowerCase();
    }
  }
  
  return null;
}

/**
 * Detectar género en la query
 */
function detectGender(query: string): 'mens' | 'womens' | 'unisex' | null {
  const lowerQuery = query.toLowerCase();
  
  // Buscar palabras clave de género
  for (const keyword of GENDER_KEYWORDS.womens) {
    if (lowerQuery.includes(keyword)) {
      return 'womens';
    }
  }
  
  for (const keyword of GENDER_KEYWORDS.mens) {
    if (lowerQuery.includes(keyword)) {
      return 'mens';
    }
  }
  
  return null;
}

/**
 * Detectar talla en la query
 */
function detectSize(query: string): string | null {
  const matches = query.match(SIZE_PATTERN);
  if (matches && matches.length > 0) {
    // Retornar el primer match normalizado
    return matches[0].trim().toLowerCase();
  }
  return null;
}

/**
 * Limpiar query: remover stop words y normalizar espacios
 */
function cleanQuery(query: string): string {
  let cleaned = query.toLowerCase();
  
  // Reemplazar caracteres especiales
  cleaned = cleaned.replace(/[^\w\s\-]/g, '');
  
  // Remover stop words
  const words = cleaned.split(/\s+/);
  const filtered = words.filter(word => {
    return word.length > 2 && !STOP_WORDS.includes(word);
  });
  
  return filtered.join(' ').trim();
}

/**
 * Normalizar query completa
 */
export function normalizeQuery(query: string, size?: string): NormalizedQuery {
  if (!query || typeof query !== 'string') {
    return {
      original: query,
      normalized: '',
      isValid: false,
      reason: 'Query vacía o inválida',
    };
  }

  const originalQuery = query.trim();

  // Detectar componentes
  const brand = detectBrand(originalQuery);
  const gender = detectGender(originalQuery);
  const detectedSize = detectSize(originalQuery) || size || null;
  
  // Limpiar query
  const cleaned = cleanQuery(originalQuery);

  // Extractar modelo (lo que queda después de remover marca)
  let model = cleaned;
  if (brand) {
    const brandWords = brand.split(/\s+/);
    for (const brandWord of brandWords) {
      model = model.replace(new RegExp(`\\b${brandWord}\\b`, 'gi'), '').trim();
    }
  }

  // Construir query normalizada
  const normalized = [
    brand || '',
    model || '',
    gender === 'womens' ? "women's" : (gender === 'mens' ? "men's" : ''),
  ]
    .filter(p => p.length > 0)
    .join(' ')
    .trim();

  return {
    original: originalQuery,
    normalized: normalized || originalQuery.toLowerCase(),
    brand: brand || undefined,
    model: model || undefined,
    gender: gender,
    size: detectedSize,
    isValid: normalized.length > 2,
    reason: normalized.length > 2 ? undefined : 'Query muy corta después normalización',
  };
}

/**
 * Generar queries para búsqueda por tienda
 * Ejemplo: "Nike Air Force 1 men's" => "Nike Air Force 1 men's site:nike.com"
 */
export function generateStoreSearchQueries(
  normalized: NormalizedQuery,
  storeDomains: Record<string, string>
): Record<string, string> {
  const queries: Record<string, string> = {};
  
  const baseQuery = normalized.normalized;
  
  for (const [store, domain] of Object.entries(storeDomains)) {
    queries[store] = `${baseQuery} site:${domain}`;
  }
  
  return queries;
}

/**
 * Validar si una query es razonable para búsqueda
 */
export function isQuerySearchable(normalized: NormalizedQuery): boolean {
  // Debe ser válido y contener al menos 2-3 caracteres significativos
  return normalized.isValid && normalized.normalized.length >= 2;
}
