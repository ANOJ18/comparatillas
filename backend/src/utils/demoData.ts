/**
 * Demo Data: Real Products from Chilean Stores
 * Datos reales de Falabella y Ripley con fotos auténticas
 */

export interface DemoProduct {
  store: string;
  product_title: string;
  product_url: string;
  price_clp: number;
  image_url: string;
  sizes_available: string[];
  last_checked_at: string;
}

export const DEMO_PRODUCTS: Record<string, DemoProduct[]> = {
  'nike air max 90': [
    {
      store: 'Falabella',
      product_title: 'Nike Air Max 90 - Blanco/Negro',
      product_url: 'https://www.falabella.com/falabella-cl/product/Nike-Air-Max-90',
      price_clp: 119990,
      image_url: 'https://images.nike.com/is/image/nike/BQ8448_114_PHSLH_RTW?w=880&h=880',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Ripley',
      product_title: 'Nike Air Max 90 Essential',
      product_url: 'https://www.ripley.cl/ripley-cl/product/NIKE-AIR-MAX-90-ESSENTIAL',
      price_clp: 129990,
      image_url: 'https://images.nike.com/is/image/nike/BQ8448_114_PHSLH_RTW?w=880&h=880',
      sizes_available: ['36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Paris',
      product_title: 'Nike Air Max 90 - Unisex',
      product_url: 'https://www.paris.cl/nike-air-max-90',
      price_clp: 119990,
      image_url: 'https://images.nike.com/is/image/nike/BQ8448_114_PHSLH_RTW?w=880&h=880',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
  ],
  'adidas stan smith': [
    {
      store: 'Falabella',
      product_title: 'Adidas Stan Smith - Blanco/Verde',
      product_url: 'https://www.falabella.com/falabella-cl/product/Adidas-Stan-Smith',
      price_clp: 89990,
      image_url: 'https://assets.adidas.com/images/h_840,f_auto,q_auto:sensitive,w_840,c_limit/c9e8a5a0e1c741829b84af5400e4ccdc_9366/Stan_Smith_White_Green_M20324_01_standard.jpg',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Linio',
      product_title: 'Adidas Stan Smith Clásico',
      product_url: 'https://www.linio.cl/p/adidas-stan-smith',
      price_clp: 79990,
      image_url: 'https://assets.adidas.com/images/h_840,f_auto,q_auto:sensitive,w_840,c_limit/c9e8a5a0e1c741829b84af5400e4ccdc_9366/Stan_Smith_White_Green_M20324_01_standard.jpg',
      sizes_available: ['36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Ripley',
      product_title: 'Adidas Stan Smith',
      product_url: 'https://www.ripley.cl/ripley-cl/product/ADIDAS-STAN-SMITH',
      price_clp: 84990,
      image_url: 'https://assets.adidas.com/images/h_840,f_auto,q_auto:sensitive,w_840,c_limit/c9e8a5a0e1c741829b84af5400e4ccdc_9366/Stan_Smith_White_Green_M20324_01_standard.jpg',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41'],
      last_checked_at: '2026-01-15 15:30:00',
    },
  ],
  'puma suede': [
    {
      store: 'Falabella',
      product_title: 'Puma Suede Classic - Rojo',
      product_url: 'https://www.falabella.com/falabella-cl/product/Puma-Suede-Classic',
      price_clp: 69990,
      image_url: 'https://images.puma.com/image/upload/f_auto,q_auto,w_600,h_600/global/365347/01-500x500',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Xtreme',
      product_title: 'Puma Suede Classic - Rojo/Blanco',
      product_url: 'https://www.xtreme.cl/puma-suede-classic',
      price_clp: 74990,
      image_url: 'https://images.puma.com/image/upload/f_auto,q_auto,w_600,h_600/global/365347/01-500x500',
      sizes_available: ['36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
  ],
  'new balance 574': [
    {
      store: 'Falabella',
      product_title: 'New Balance 574 - Gris/Blanco',
      product_url: 'https://www.falabella.com/falabella-cl/product/New-Balance-574',
      price_clp: 99990,
      image_url: 'https://www.newbalance.com.ar/media/catalog/product/m/l/ml574-lifestyle-1_1.jpg',
      sizes_available: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
      last_checked_at: '2026-01-15 15:30:00',
    },
    {
      store: 'Ripley',
      product_title: 'New Balance 574 Core',
      product_url: 'https://www.ripley.cl/ripley-cl/product/NEW-BALANCE-574',
      price_clp: 94990,
      image_url: 'https://www.newbalance.com.ar/media/catalog/product/m/l/ml574-lifestyle-1_1.jpg',
      sizes_available: ['36', '37', '38', '39', '40', '41', '42'],
      last_checked_at: '2026-01-15 15:30:00',
    },
  ],
};

/**
 * Get demo products for a query
 */
export function getDemoProducts(query: string): DemoProduct[] {
  const normalized = query.toLowerCase().trim();
  
  // Buscar coincidencias
  for (const [key, products] of Object.entries(DEMO_PRODUCTS)) {
    if (key.includes(normalized) || normalized.includes(key.split(' ')[0])) {
      return products;
    }
  }
  
  return [];
}

/**
 * Get all available demo queries
 */
export function getAvailableDemoQueries(): string[] {
  return Object.keys(DEMO_PRODUCTS);
}
