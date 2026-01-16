/**
 * Trend Catalog: Catálogo de zapatillas en tendencia
 * Fuente: modelos reales disponibles en tiendas chilenas
 */

export interface TrendProduct {
  id: string;
  brand: string;
  model: string;
  categories: string[];
  description?: string;
  isActive: boolean;
  addedAt: string;
}

export interface TrendMatch {
  matched: boolean;
  product?: TrendProduct;
  confidence: 'high' | 'medium' | 'low' | null;
  reason: string;
}

/**
 * Catálogo de tendencias (modelos reales disponibles en Chile)
 * Actualizado: enero 2026
 */
export const TREND_CATALOG: TrendProduct[] = [
  // Nike (popular models in Chile)
  {
    id: 'nike-air-force-1',
    brand: 'Nike',
    model: 'Air Force 1',
    categories: ['classic', 'casual', 'mens', 'womens', 'unisex'],
    description: 'Clásico icónico de Nike, disponible en múltiples colores',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'nike-air-max-90',
    brand: 'Nike',
    model: 'Air Max 90',
    categories: ['casual', 'running', 'mens', 'womens'],
    description: 'Con visible Air Max cushioning, muy popular',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'nike-air-max-270',
    brand: 'Nike',
    model: 'Air Max 270',
    categories: ['casual', 'running', 'mens', 'womens'],
    description: 'Diseño moderno con máximo confort',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'nike-jordan-1-retro',
    brand: 'Nike',
    model: 'Jordan 1 Retro',
    categories: ['basketball', 'casual', 'mens', 'collectible'],
    description: 'Clásico de basketball, muy buscado',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'nike-react-infinity-run',
    brand: 'Nike',
    model: 'React Infinity Run',
    categories: ['running', 'sports', 'mens', 'womens'],
    description: 'Zapatilla de running de alta performance',
    isActive: true,
    addedAt: '2024-01-01',
  },

  // Adidas (popular models in Chile)
  {
    id: 'adidas-stan-smith',
    brand: 'Adidas',
    model: 'Stan Smith',
    categories: ['classic', 'casual', 'mens', 'womens', 'unisex'],
    description: 'Ícono de Adidas desde 1965',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'adidas-ultraboost',
    brand: 'Adidas',
    model: 'Ultraboost',
    categories: ['running', 'casual', 'mens', 'womens'],
    description: 'Tecnología Boost revolucionaria',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'adidas-nmd',
    brand: 'Adidas',
    model: 'NMD',
    categories: ['running', 'casual', 'mens', 'womens'],
    description: 'Diseño minimalista y moderno',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'adidas-superstar',
    brand: 'Adidas',
    model: 'Superstar',
    categories: ['casual', 'classic', 'mens', 'womens'],
    description: 'Shell-toe classic desde 1969',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'adidas-yeezy',
    brand: 'Adidas',
    model: 'Yeezy',
    categories: ['casual', 'collectible', 'mens', 'womens'],
    description: 'Colaboración Kanye West, muy buscado',
    isActive: true,
    addedAt: '2024-01-01',
  },

  // Puma
  {
    id: 'puma-rs-x',
    brand: 'Puma',
    model: 'RS-X',
    categories: ['casual', 'retro', 'mens', 'womens'],
    description: 'Retro revival con estilo moderno',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'puma-suede-classic',
    brand: 'Puma',
    model: 'Suede Classic',
    categories: ['casual', 'classic', 'mens', 'womens'],
    description: 'Clásico icónico de Puma',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'puma-future-rider',
    brand: 'Puma',
    model: 'Future Rider',
    categories: ['casual', 'retro', 'mens', 'womens'],
    description: 'Inspirado en modelos retro',
    isActive: true,
    addedAt: '2024-01-01',
  },

  // New Balance
  {
    id: 'newbalance-574',
    brand: 'New Balance',
    model: '574',
    categories: ['casual', 'running', 'mens', 'womens'],
    description: 'Best-seller global de New Balance',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'newbalance-990',
    brand: 'New Balance',
    model: '990',
    categories: ['running', 'premium', 'mens'],
    description: 'Zapatilla made in USA de alta calidad',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'newbalance-530',
    brand: 'New Balance',
    model: '530',
    categories: ['casual', 'retro', 'mens', 'womens'],
    description: 'Retro 90s muy popular',
    isActive: true,
    addedAt: '2024-01-01',
  },

  // Converse
  {
    id: 'converse-chuck-taylor',
    brand: 'Converse',
    model: 'Chuck Taylor All Star',
    categories: ['casual', 'classic', 'mens', 'womens', 'unisex'],
    description: 'Ícono del sneaker casual',
    isActive: true,
    addedAt: '2024-01-01',
  },

  // Vans
  {
    id: 'vans-old-skool',
    brand: 'Vans',
    model: 'Old Skool',
    categories: ['casual', 'skate', 'mens', 'womens'],
    description: 'Clásico del skate con side stripe',
    isActive: true,
    addedAt: '2024-01-01',
  },
  {
    id: 'vans-sk8-hi',
    brand: 'Vans',
    model: 'Sk8-Hi',
    categories: ['casual', 'skate', 'mens', 'womens'],
    description: 'High-top skateboarding essential',
    isActive: true,
    addedAt: '2024-01-01',
  },
];

/**
 * Buscar producto en el catálogo de tendencias
 */
export function matchTrend(query: string, brand?: string, model?: string): TrendMatch {
  const lowerQuery = query.toLowerCase();

  // Si tenemos brand y model específicos, buscar exacto
  if (brand && model) {
    const exact = TREND_CATALOG.find(p =>
      p.brand.toLowerCase() === brand.toLowerCase() &&
      p.model.toLowerCase() === model.toLowerCase() &&
      p.isActive
    );

    if (exact) {
      return {
        matched: true,
        product: exact,
        confidence: 'high',
        reason: 'Coincidencia exacta de brand y modelo',
      };
    }
  }

  // Buscar por brand
  if (brand) {
    const byBrand = TREND_CATALOG.filter(p =>
      p.brand.toLowerCase().includes(brand.toLowerCase()) && p.isActive
    );

    if (byBrand.length > 0) {
      // Si tenemos modelo, buscar best match
      if (model) {
        const modelMatch = byBrand.find(p =>
          p.model.toLowerCase().includes(model.toLowerCase())
        );
        if (modelMatch) {
          return {
            matched: true,
            product: modelMatch,
            confidence: 'high',
            reason: 'Coincidencia de brand y modelo parcial',
          };
        }
      }

      // Retornar primer resultado por brand
      return {
        matched: true,
        product: byBrand[0],
        confidence: 'medium',
        reason: `Coincidencia de marca: ${brand}`,
      };
    }
  }

  // Buscar por keywords en query
  const keywords = lowerQuery.split(/\s+/);
  const matchedByKeywords = TREND_CATALOG.filter(p => {
    const searchText = `${p.brand} ${p.model}`.toLowerCase();
    return keywords.some(kw => kw.length > 2 && searchText.includes(kw));
  }).filter(p => p.isActive);

  if (matchedByKeywords.length > 0) {
    return {
      matched: true,
      product: matchedByKeywords[0],
      confidence: 'medium',
      reason: `Coincidencia por palabras clave: ${matchedByKeywords[0].brand} ${matchedByKeywords[0].model}`,
    };
  }

  // No hay coincidencia
  return {
    matched: false,
    product: undefined,
    confidence: null,
    reason: 'Producto no encontrado en catálogo de tendencias',
  };
}

/**
 * Obtener todos los productos activos
 */
export function getActiveTrends(): TrendProduct[] {
  return TREND_CATALOG.filter(p => p.isActive);
}

/**
 * Filtrar por brand
 */
export function getTrendsByBrand(brand: string): TrendProduct[] {
  return TREND_CATALOG.filter(
    p => p.brand.toLowerCase() === brand.toLowerCase() && p.isActive
  );
}

/**
 * Filtrar por categoría
 */
export function getTrendsByCategory(category: string): TrendProduct[] {
  return TREND_CATALOG.filter(
    p => p.categories.includes(category) && p.isActive
  );
}
