/**
 * EJEMPLO DE RESPUESTAS REALES DE APIFY
 * Casos de uso y datos simulados pero realistas
 */

// ========================================
// CASO 1: Búsqueda exitosa - Trend Match
// ========================================

export const EXAMPLE_SEARCH_SUCCESS = {
  query: "Nike Air Force 1",
  trend_match: true,
  trend_product: {
    brand: "Nike",
    model: "Air Force 1",
  },
  results: [
    {
      store: "Falabella",
      product_title:
        "Nike Air Force 1 '07 Blanco Hombre Talla 35-45 | Falabella Chile",
      product_url:
        "https://www.falabella.com/falabella-cl/producto/NIKE-AIR-FORCE-1-07/123456789",
      image_url:
        "https://images.falabella.com/m/1500x1500/nike-air-force-1-07-white.jpg",
      price_clp: 89990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Ripley",
      product_title: "Nike Air Force 1 Low Unisex Zapatilla de Cuero Blanco",
      product_url:
        "https://www.ripley.cl/producto/nike-air-force-1-low-abc123/989898",
      image_url:
        "https://media.ripley.cl/products/99898989/image-500.webp",
      price_clp: 94990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Paris",
      product_title: "Nike Air Force 1 '07 LV8 M Blanca",
      product_url:
        "https://www.paris.cl/zapatillas-nike-air-force-1-07-lv8/p/5678901",
      image_url: "https://images.paris.cl/image-m/5678901-1000.jpg",
      price_clp: 99990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Linio",
      product_title: "Nike Air Force 1 Blanca - Hombre (36-44)",
      product_url:
        "https://www.linio.cl/p/nike-air-force-1-blanca-hombre-xyzabc",
      image_url:
        "https://linio-images.s3.amazonaws.com/air-force-1-white-xl.jpg",
      price_clp: 84990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Xtreme",
      product_title: "Air Force 1 `07 - Nike",
      product_url: "https://xtreme.cl/producto/nike-air-force-1-07/12345",
      image_url: "https://cdn.xtreme.cl/products/air-force-1-white.png",
      price_clp: 92990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
  ],
  empty_state: {
    show: false,
    message: "",
  },
  debug: {
    apify_run_id: "xYzAbC123456DefGh789",
    items_fetched: 5,
  },
};

// ========================================
// CASO 2: Sin match con tendencias
// ========================================

export const EXAMPLE_NO_TREND_MATCH = {
  query: "zapatillas marca desconocida xyz pro max",
  trend_match: false,
  results: [],
  empty_state: {
    show: true,
    message:
      "Este modelo no está en nuestro catálogo de tendencias. Busca modelos populares como Air Force, Stan Smith, Ultraboost, etc.",
  },
};

// ========================================
// CASO 3: Trend match pero sin resultados
// ========================================

export const EXAMPLE_TREND_MATCH_NO_RESULTS = {
  query: "Adidas Ultraboost edición limitada 2026",
  trend_match: true,
  trend_product: {
    brand: "Adidas",
    model: "Ultraboost",
  },
  results: [],
  empty_state: {
    show: true,
    message:
      "No encontramos este modelo en las tiendas participantes. Intenta con otra búsqueda.",
  },
  debug: {
    apify_run_id: "abcDEF789012ghi",
    items_fetched: 0,
  },
};

// ========================================
// CASO 4: Resultados parciales (sin imagen)
// ========================================

export const EXAMPLE_PARTIAL_DATA = {
  query: "Puma RS-X",
  trend_match: true,
  trend_product: {
    brand: "Puma",
    model: "RS-X",
  },
  results: [
    {
      store: "Falabella",
      product_title: "Puma RS-X Sneakers Unisex",
      product_url:
        "https://www.falabella.com/falabella-cl/producto/PUMA-RSX/111111",
      image_url:
        "https://images.falabella.com/puma-rsx-white-2026.jpg",
      price_clp: 74990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Ripley",
      product_title: "Puma RS-X Maze", 
      product_url: "https://www.ripley.cl/producto/puma-rs-x-maze/222222",
      // ❌ Sin image_url - UI debe manejar esto
      price_clp: 69990,
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
    {
      store: "Xtreme",
      product_title: "Puma RS-X",
      product_url: "https://xtreme.cl/producto/puma-rs-x/333333",
      image_url: "https://cdn.xtreme.cl/puma-rsx.png",
      // ❌ Sin price_clp - UI debe manejar esto
      currency: "CLP",
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
  ],
  empty_state: {
    show: false,
    message: "",
  },
  debug: {
    apify_run_id: "xyz789abc123",
    items_fetched: 3,
  },
};

// ========================================
// CASO 5: Error - Token no configurado
// ========================================

export const EXAMPLE_ERROR_NO_TOKEN = {
  error: "Search failed",
  message: "APIFY_TOKEN not configured",
};

// ========================================
// CASO 6: Error - Actor ID inválido
// ========================================

export const EXAMPLE_ERROR_INVALID_ACTOR = {
  error: "Search failed",
  message:
    "Apify API error (404): Actor with ID 'invalid-actor-id' does not exist",
};

// ========================================
// RESPUESTA CON TODOS LOS CAMPOS (DOCUMENTACION)
// ========================================

export const EXAMPLE_FULL_SCHEMA = {
  // Query original del usuario
  query: "Nike Air Force 1",

  // Si el modelo está en nuestro catálogo de tendencias
  trend_match: true,
  trend_product: {
    brand: "Nike",
    model: "Air Force 1",
  },

  // Array de resultados (solo datos verificados)
  results: [
    {
      // Nombre de la tienda (de whitelist)
      store: "Falabella",

      // Título del producto exacto de la tienda
      product_title: "Nike Air Force 1 '07 Blanco",

      // URL real del producto (verificada que existe)
      product_url: "https://www.falabella.com/...",

      // URL de la imagen (puede estar ausente, UI maneja gracefully)
      image_url: "https://images.falabella.com/...",

      // Precio en CLP (puede estar ausente si tienda no lo muestra)
      price_clp: 89990,

      // Siempre "CLP" para Chile
      currency: "CLP",

      // ISO timestamp de cuándo se scraped
      last_checked_at: "2026-01-15T10:32:45.123Z",
    },
  ],

  // Estado vacío: mostrar UI honesta
  empty_state: {
    show: false, // true si results es vacío o trend_match es false
    message: "", // Mensaje para mostrar al usuario
  },

  // Debug info (optional, útil para monitoreo)
  debug: {
    apify_run_id: "abc123", // ID del run en Apify
    items_fetched: 5, // Cuántos items retornó Apify antes de filtrar
    error: null, // Error si ocurrió alguno
  },
};

// ========================================
// MOCK PARA TESTING
// ========================================

export function getMockResponse(
  scenario:
    | "success"
    | "no_trend_match"
    | "trend_no_results"
    | "partial_data"
    | "error_token"
    | "error_actor"
): unknown {
  const scenarios: Record<string, unknown> = {
    success: EXAMPLE_SEARCH_SUCCESS,
    no_trend_match: EXAMPLE_NO_TREND_MATCH,
    trend_no_results: EXAMPLE_TREND_MATCH_NO_RESULTS,
    partial_data: EXAMPLE_PARTIAL_DATA,
    error_token: EXAMPLE_ERROR_NO_TOKEN,
    error_actor: EXAMPLE_ERROR_INVALID_ACTOR,
  };

  return scenarios[scenario] || EXAMPLE_SEARCH_SUCCESS;
}
