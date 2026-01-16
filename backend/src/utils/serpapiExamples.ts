/**
 * Ejemplos de respuestas reales de SerpAPI
 * Usados para testing y demostración
 */

export const SERPAPI_EXAMPLES = {
  /**
   * Respuesta típica de Google Shopping para "Adidas Samba"
   * Contiene productos reales con imagen, link y precio
   */
  ADIDAS_SAMBA_SHOPPING: {
    search_parameters: {
      q: 'Adidas Samba Chile',
      engine: 'google_shopping',
      gl: 'cl',
      hl: 'es',
      location: 'Chile',
    },
    shopping_results: [
      {
        position: 1,
        title: 'Adidas Samba OG Blanco Negro',
        link: 'https://www.falabella.com/falabella-cl/product/8980012345/adidas-samba-og',
        product_id: '15839838377502589',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
        image: 'https://www.falabella.com/images/8980012345.jpg',
        source: 'Falabella',
        price: '$59.990',
      },
      {
        position: 2,
        title: 'Adidas Samba Mujer Blanco',
        link: 'https://www.ripley.cl/ripley-cl/producto/8000456789/adidas-samba-mujer',
        product_id: '15839838377502590',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
        image: 'https://assets.ripley.cl/images/8000456789.jpg',
        source: 'Ripley',
        price: '$54.990',
      },
      {
        position: 3,
        title: 'Adidas Samba Azul Marino',
        link: 'https://www.paris.cl/paris-cl/producto/adi-samba-azul/adidas-samba-azul',
        product_id: '15839838377502591',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
        image: 'https://img.paris.cl/adidas/samba/azul.jpg',
        price: '$62.990',
      },
      {
        position: 4,
        title: 'Adidas Samba + Medias Deportivas',
        link: 'https://www.linio.cl/p/adidas-samba-pack',
        product_id: '15839838377502592',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
        image: 'https://static.linio.com/images/adi-samba-pack.jpg',
        price: 'CLP 67.990',
      },
      {
        position: 5,
        title: 'Adidas Samba Classic Blanco Puro',
        link: 'https://www.lifestyle.cl/producto/adidas-samba-classic',
        product_id: '15839838377502593',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
        image: 'https://cdn.lifestyle.cl/adidas-samba-classic.jpg',
        price: '$58.890',
      },
    ],
  },

  /**
   * Respuesta cuando google_shopping no tiene resultados
   * Fallback a google organic search
   */
  NIKE_AIR_FORCE_ORGANIC: {
    search_parameters: {
      q: 'Nike Air Force 1 Chile comprar',
      engine: 'google',
      gl: 'cl',
      hl: 'es',
      location: 'Chile',
    },
    organic_results: [
      {
        position: 1,
        title: 'Nike Air Force 1 07 Blanco - Falabella',
        link: 'https://www.falabella.com/falabella-cl/producto/nike-air-force-1-07-blanco',
        snippet: 'Compra online Nike Air Force 1 07 en Falabella. Envío gratis en compras superiores a $50.000',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=nike+air+force&tbm=shop&...w=200',
        image: 'https://www.falabella.com/images/nike-af1-blanco.jpg',
      },
      {
        position: 2,
        title: 'Nike Air Force 1 - Ripley',
        link: 'https://www.ripley.cl/ripley-cl/producto/nike-air-force-1',
        snippet: 'Zapatillas Nike Air Force 1 disponibles en diferentes colores',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=nike+air+force&tbm=shop&...w=200',
        image: 'https://assets.ripley.cl/images/nike-af1.jpg',
      },
    ],
  },

  /**
   * Respuesta con algunos productos sin imagen
   * El provider debe descartar los sin imagen
   */
  PUMA_WITH_INCOMPLETE: {
    search_parameters: {
      q: 'Puma RS-X Chile',
      engine: 'google_shopping',
      gl: 'cl',
      hl: 'es',
    },
    shopping_results: [
      {
        position: 1,
        title: 'Puma RS-X Blanco Negro',
        link: 'https://www.falabella.com/producto/puma-rs-x',
        thumbnail: 'https://lh3.googleusercontent.com/shopping?q=puma+rs-x&tbm=shop&...w=200',
        image: 'https://www.falabella.com/images/puma-rs-x.jpg',
        price: '$49.990',
      },
      {
        position: 2,
        title: 'Puma RS-X Rojo',
        link: 'https://www.ripley.cl/producto/puma-rs-x-rojo',
        // Sin thumbnail ni image - será rechazado
        price: '$45.990',
      },
      {
        position: 3,
        title: 'Puma RS-X Verde',
        link: 'https://www.lifestyle.cl/puma-rs-x-verde',
        image: 'https://cdn.lifestyle.cl/puma-rs-x-verde.jpg',
        price: '$51.990',
      },
    ],
  },

  /**
   * Respuesta sin resultados (modelo no existe o no está disponible)
   */
  NO_RESULTS: {
    search_parameters: {
      q: 'Zapatilla XYZ Model Inexistente Chile',
      engine: 'google_shopping',
      gl: 'cl',
      hl: 'es',
    },
  },

  /**
   * Formato parseado que retorna serpapiSearch.ts
   * Esto es lo que se pasa a SearchResult
   */
  PARSED_ADIDAS_SAMBA: [
    {
      title: 'Adidas Samba OG Blanco Negro',
      product_url: 'https://www.falabella.com/falabella-cl/product/8980012345/adidas-samba-og',
      image_url: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
      price_clp: 59990,
      store: 'Falabella',
      source: 'serpapi_shopping',
    },
    {
      title: 'Adidas Samba Mujer Blanco',
      product_url: 'https://www.ripley.cl/ripley-cl/producto/8000456789/adidas-samba-mujer',
      image_url: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
      price_clp: 54990,
      store: 'Ripley',
      source: 'serpapi_shopping',
    },
    {
      title: 'Adidas Samba Azul Marino',
      product_url: 'https://www.paris.cl/paris-cl/producto/adi-samba-azul/adidas-samba-azul',
      image_url: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
      price_clp: 62990,
      store: 'Paris',
      source: 'serpapi_shopping',
    },
    {
      title: 'Adidas Samba + Medias Deportivas',
      product_url: 'https://www.linio.cl/p/adidas-samba-pack',
      image_url: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
      price_clp: 67990,
      store: 'Linio',
      source: 'serpapi_shopping',
    },
    {
      title: 'Adidas Samba Classic Blanco Puro',
      product_url: 'https://www.lifestyle.cl/producto/adidas-samba-classic',
      image_url: 'https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200',
      price_clp: 58890,
      store: 'Lifestyle',
      source: 'serpapi_shopping',
    },
  ],
};

/**
 * Retorna un ejemplo aleatorio para testing
 */
export function getRandomSerpapiExample(): (typeof SERPAPI_EXAMPLES)[keyof typeof SERPAPI_EXAMPLES] {
  const examples = Object.values(SERPAPI_EXAMPLES);
  return examples[Math.floor(Math.random() * examples.length)];
}

export default SERPAPI_EXAMPLES;
