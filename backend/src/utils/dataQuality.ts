/**
 * Data Quality & UX Utilities
 * 
 * Funciones para normalizar, filtrar y agrupar datos de búsqueda
 * Garantiza que solo se muestran resultados con datos REALES
 */

import { URL } from 'url';

export interface NormalizedProduct {
  title: string;
  product_url: string;
  image_url: string;
  price_number: number; // Número puro en CLP
  store: string; // Nombre normalizado (Falabella, Paris, etc)
  source: string; // Proveedor (serpapi_organic, etc)
  sizes_available: string[]; // Vacío si no hay datos reales
  raw_price?: string; // Precio original antes de parsear
}

export interface MainProduct {
  title: string;
  image_url: string;
}

export interface GroupedOffer {
  store: string;
  price_number: number;
  product_url: string;
  price_clp_formatted: string;
}

export interface ProcessedSearchResult {
  main_product: MainProduct;
  offers: GroupedOffer[];
  total_offers: number;
  price_range: {
    min: number;
    max: number;
  };
}

/**
 * Parse precio a número (CLP)
 * Maneja formatos: "59.990", "$59.990", "59990", etc.
 * 
 * @param priceStr - String del precio
 * @returns Número puro en CLP, 0 si no es válido
 */
export function parsePriceCLP(priceStr: string | undefined | null): number {
  if (!priceStr || typeof priceStr !== 'string') {
    return 0;
  }

  // Limpiar: remover $, CLP, espacios
  let cleaned = priceStr
    .replace(/[$CLP\s]/gi, '')
    .replace(/[.,]/g, (match) => match === ',' ? '.' : match); // Normalizar decimales

  const num = parseFloat(cleaned);
  
  // Validar que sea número válido y positivo
  if (isNaN(num) || num <= 0) {
    return 0;
  }

  // Si el número es pequeño (<100), probablemente es decimal en lugar de CLP
  // Los precios CLP son al menos >1000
  if (num < 1000) {
    return 0;
  }

  return Math.floor(num); // Retornar como entero
}

/**
 * Normalizar nombre de tienda
 * Primero intenta extraer desde URL, si no funciona usa el string proporcionado
 * 
 * @param storeNameOrUrl - URL o nombre de tienda
 * @returns Nombre normalizado (Falabella, Paris, Ripley, etc)
 */
export function normalizeStore(storeNameOrUrl: string | undefined | null): string {
  if (!storeNameOrUrl || typeof storeNameOrUrl !== 'string') {
    return 'Tienda';
  }

  const input = storeNameOrUrl.trim();

  // Si es "Tienda" o "Unknown", intentar extraer desde contexto (retornar como es)
  if (input === 'Tienda' || input === 'Unknown' || input === '') {
    return 'Tienda';
  }

  // Si ya es un nombre conocido, retornarlo
  const knownStores = ['Falabella', 'Ripley', 'Paris', 'Linio', 'Nike', 'Adidas', 'Puma', 'BBOlivia', 'Sprinter', 'Lifestyle'];
  if (knownStores.includes(input)) {
    return input;
  }

  try {
    // Si es URL, extraer hostname
    if (input.startsWith('http')) {
      const urlObj = new URL(input);
      const hostname = urlObj.hostname.toLowerCase();

      // Mapeo de dominios a nombres legibles
      const storeMap: Record<string, string> = {
        'falabella.com': 'Falabella',
        'falabella.cl': 'Falabella',
        'ripley.com.cl': 'Ripley',
        'ripley.cl': 'Ripley',
        'paris.cl': 'Paris',
        'paris.com.cl': 'Paris',
        'bbolivia.com': 'BBOlivia',
        'adidas.cl': 'Adidas',
        'nike.com': 'Nike',
        'nike.cl': 'Nike',
        'puma.com': 'Puma',
        'puma.cl': 'Puma',
        'linio.cl': 'Linio',
        'mercadolibre.cl': 'Mercado Libre',
        'amazon.com': 'Amazon',
        'cordierite.cl': 'Cordierite',
        'sprinterchile.cl': 'Sprinter',
        'lifestyle.cl': 'Lifestyle',
        'sotomayorcc.cl': 'Sotomayor',
      };

      // Buscar coincidencia exacta
      if (storeMap[hostname]) {
        return storeMap[hostname];
      }

      // Buscar coincidencia parcial (dominio principal)
      for (const [domain, name] of Object.entries(storeMap)) {
        if (hostname.includes(domain.split('.')[0])) {
          return name;
        }
      }

      // Si no hay coincidencia, extraer dominio principal
      const domainParts = hostname.split('.');
      const mainDomain = domainParts[0];
      
      // Capitalizar primeras letras
      return mainDomain
        .split(/[-_]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }

    // Si no es URL, es un string simple - intenta mapear conocidos
    const lower = input.toLowerCase();
    if (lower.includes('falabella')) return 'Falabella';
    if (lower.includes('ripley')) return 'Ripley';
    if (lower.includes('paris')) return 'Paris';
    if (lower.includes('linio')) return 'Linio';
    if (lower.includes('nike')) return 'Nike';
    if (lower.includes('adidas')) return 'Adidas';
    if (lower.includes('puma')) return 'Puma';

    // Si no coincide con nada, retornar el nombre como está si no es vacío
    return input.length > 0 ? input : 'Tienda';
  } catch (error) {
    return input.length > 0 ? input : 'Tienda';
  }
}

/**
 * Elegir el producto principal basado en similitud con query
 * 
 * @param products - Array de productos normalizados
 * @param query - Query original del usuario
 * @returns Producto principal con imagen y título
 */
export function pickMainProduct(
  products: NormalizedProduct[],
  query: string
): MainProduct {
  if (products.length === 0) {
    return {
      title: query,
      image_url: '',
    };
  }

  // Normalizar query para comparación
  const normalizedQuery = query.toLowerCase().trim();

  // Calcular similitud simple: cantidad de palabras del query que aparecen en el título
  let bestMatch = products[0];
  let bestScore = 0;

  for (const product of products) {
    const titleLower = product.title.toLowerCase();
    const queryWords = normalizedQuery.split(/\s+/);
    
    let score = 0;
    for (const word of queryWords) {
      if (titleLower.includes(word)) {
        score += 1;
      }
    }

    // Bonus si el título es más corto y específico
    if (titleLower.length < 100) {
      score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = product;
    }
  }

  return {
    title: bestMatch.title,
    image_url: bestMatch.image_url,
  };
}

/**
 * Agrupar ofertas por tienda y ordenar por precio
 * 
 * @param products - Array de productos normalizados
 * @returns Array de ofertas ordenadas por precio ascendente (sin precio al final)
 */
export function groupOffers(products: NormalizedProduct[]): GroupedOffer[] {
  // Mapeo para evitar duplicados por tienda (guardar el más barato)
  const offersByStore = new Map<string, NormalizedProduct>();

  for (const product of products) {
    const existing = offersByStore.get(product.store);
    
    // Guardar si es el primero o si es más barato
    if (!existing || (product.price_number > 0 && (existing.price_number === 0 || product.price_number < existing.price_number))) {
      offersByStore.set(product.store, product);
    }
  }

  // Convertir a array de ofertas y ordenar por precio
  const offers: GroupedOffer[] = Array.from(offersByStore.values()).map(product => ({
    store: product.store,
    price_number: product.price_number,
    product_url: product.product_url,
    price_clp_formatted: product.price_number > 0 ? formatCLP(product.price_number) : 'Precio no disponible',
  }));

  // Ordenar: primero por precio (ascendente), luego sin precio al final
  offers.sort((a, b) => {
    if (a.price_number === 0 && b.price_number === 0) return 0;
    if (a.price_number === 0) return 1; // Sin precio al final
    if (b.price_number === 0) return -1;
    return a.price_number - b.price_number;
  });

  return offers;
}

/**
 * Formatear precio a CLP con separadores
 * 
 * @param price - Número en CLP
 * @returns String formateado "CLP $59.990" o "Precio no disponible"
 */
export function formatCLP(price: number): string {
  if (price <= 0) {
    return 'Precio no disponible';
  }

  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Filtrar productos: SOLO con URLs válidas (precio es opcional pero preferente)
 * En SerpAPI no siempre está disponible el precio en snippets
 * 
 * @param products - Array de productos
 * @returns Array filtrado
 */
export function filterValidProducts(products: NormalizedProduct[]): NormalizedProduct[] {
  return products.filter(product => {
    // Reglas duras:
    // 1. URL válida (comienza con http) - REQUERIDO
    const hasValidUrl = 
      product.product_url &&
      (product.product_url.startsWith('http://') || product.product_url.startsWith('https://'));
    
    // 2. Tienda NO es "Unknown" o genérica - REQUERIDO
    const hasValidStore = product.store && product.store !== 'Unknown' && product.store !== 'Tienda';

    // 3. PREFERENTE: Debe tener precio real, pero si no tiene, igual pasa
    // (mostrará "Precio no disponible" en la UI)
    const hasValidPrice = product.price_number && product.price_number > 0;

    // Retornar solo si tiene: URL válida + Tienda válida
    // Si tiene precio, mejor; si no, también se muestra
    return hasValidUrl && hasValidStore;
  });
}

/**
 * Crear respuesta procesada para UI "una sola zapatilla + ofertas"
 * 
 * @param products - Productos normalizados
 * @param query - Query original
 * @returns Objeto con main_product + ofertas agrupadas
 */
export function createProcessedResponse(
  products: NormalizedProduct[],
  query: string
): ProcessedSearchResult | null {
  // Filtrar: solo productos VÁLIDOS
  const validProducts = filterValidProducts(products);

  if (validProducts.length === 0) {
    return null;
  }

  // Elegir producto principal
  const mainProduct = pickMainProduct(validProducts, query);

  // Agrupar ofertas por tienda
  const offers = groupOffers(validProducts);

  // Calcular rango de precios
  const prices = offers.map(o => o.price_number);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return {
    main_product: mainProduct,
    offers,
    total_offers: offers.length,
    price_range: {
      min: minPrice,
      max: maxPrice,
    },
  };
}
