# Ejemplo de Respuesta SerpAPI: "Adidas Samba"

## Flujo Completo de Búsqueda

Cuando el usuario busca **"Adidas Samba"** en http://localhost:3000, ocurre:

```
1. Frontend envía GET /api/search?q=adidas%20samba&country=CL
2. Backend normaliza: "adidas samba"
3. Backend valida contra trend catalog: ✅ MATCH (brand: adidas, model: samba)
4. Backend llama a SerpAPI:
   - engine: google_shopping
   - query: "adidas samba"
   - gl: cl
   - hl: es
5. SerpAPI devuelve 5 productos de Google Shopping
6. Backend parsea y valida:
   - ✅ Producto 1: Falabella (tiene image_url + product_url)
   - ✅ Producto 2: Ripley (tiene image_url + product_url)
   - ✅ Producto 3: Paris (tiene image_url + product_url)
   - ✅ Producto 4: Linio (tiene image_url + product_url)
   - ✅ Producto 5: Lifestyle (tiene image_url + product_url)
7. Backend retorna 5 resultados con imágenes REALES
8. Frontend renderiza 5 tarjetas con imágenes de tiendas chilenas
```

## Respuesta de SerpAPI (Raw)

```json
{
  "search_parameters": {
    "q": "Adidas Samba",
    "engine": "google_shopping",
    "gl": "cl",
    "hl": "es",
    "location": "Chile"
  },
  "shopping_results": [
    {
      "position": 1,
      "title": "Adidas Samba OG Blanco Negro",
      "link": "https://www.falabella.com/falabella-cl/product/8980012345/adidas-samba-og",
      "product_id": "15839838377502589",
      "thumbnail": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "image": "https://www.falabella.com/images/8980012345.jpg",
      "source": "Falabella",
      "price": "$59.990"
    },
    {
      "position": 2,
      "title": "Adidas Samba Mujer Blanco",
      "link": "https://www.ripley.cl/ripley-cl/producto/8000456789/adidas-samba-mujer",
      "product_id": "15839838377502590",
      "thumbnail": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "image": "https://assets.ripley.cl/images/8000456789.jpg",
      "source": "Ripley",
      "price": "$54.990"
    },
    {
      "position": 3,
      "title": "Adidas Samba Azul Marino",
      "link": "https://www.paris.cl/paris-cl/producto/adi-samba-azul/adidas-samba-azul",
      "product_id": "15839838377502591",
      "thumbnail": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "image": "https://img.paris.cl/adidas/samba/azul.jpg",
      "price": "$62.990"
    },
    {
      "position": 4,
      "title": "Adidas Samba + Medias Deportivas",
      "link": "https://www.linio.cl/p/adidas-samba-pack",
      "product_id": "15839838377502592",
      "thumbnail": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "image": "https://static.linio.com/images/adi-samba-pack.jpg",
      "price": "CLP 67.990"
    },
    {
      "position": 5,
      "title": "Adidas Samba Classic Blanco Puro",
      "link": "https://www.lifestyle.cl/producto/adidas-samba-classic",
      "product_id": "15839838377502593",
      "thumbnail": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "image": "https://cdn.lifestyle.cl/adidas-samba-classic.jpg",
      "price": "$58.890"
    }
  ]
}
```

## Respuesta del Backend (Parseada)

Después de parsear y validar, el backend retorna:

```json
{
  "query": "Adidas Samba",
  "normalized_query": "adidas samba",
  "trend_match": {
    "matched": true,
    "brand": "adidas",
    "model": "samba"
  },
  "results": [
    {
      "store": "Falabella",
      "product_title": "Adidas Samba OG Blanco Negro",
      "product_url": "https://www.falabella.com/falabella-cl/product/8980012345/adidas-samba-og",
      "image_url": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "price_clp": 59990,
      "sizes_available": [],
      "last_checked_at": "2026-01-15 10:30:45",
      "validation": {
        "ok": true,
        "reason": "Real data from serpapi_shopping",
        "finalUrl": "https://www.falabella.com/falabella-cl/product/8980012345/adidas-samba-og",
        "statusCode": 200
      }
    },
    {
      "store": "Ripley",
      "product_title": "Adidas Samba Mujer Blanco",
      "product_url": "https://www.ripley.cl/ripley-cl/producto/8000456789/adidas-samba-mujer",
      "image_url": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "price_clp": 54990,
      "sizes_available": [],
      "last_checked_at": "2026-01-15 10:30:45",
      "validation": {
        "ok": true,
        "reason": "Real data from serpapi_shopping",
        "finalUrl": "https://www.ripley.cl/ripley-cl/producto/8000456789/adidas-samba-mujer",
        "statusCode": 200
      }
    },
    {
      "store": "Paris",
      "product_title": "Adidas Samba Azul Marino",
      "product_url": "https://www.paris.cl/paris-cl/producto/adi-samba-azul/adidas-samba-azul",
      "image_url": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "price_clp": 62990,
      "sizes_available": [],
      "last_checked_at": "2026-01-15 10:30:45",
      "validation": {
        "ok": true,
        "reason": "Real data from serpapi_shopping",
        "finalUrl": "https://www.paris.cl/paris-cl/producto/adi-samba-azul/adidas-samba-azul",
        "statusCode": 200
      }
    },
    {
      "store": "Linio",
      "product_title": "Adidas Samba + Medias Deportivas",
      "product_url": "https://www.linio.cl/p/adidas-samba-pack",
      "image_url": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "price_clp": 67990,
      "sizes_available": [],
      "last_checked_at": "2026-01-15 10:30:45",
      "validation": {
        "ok": true,
        "reason": "Real data from serpapi_shopping",
        "finalUrl": "https://www.linio.cl/p/adidas-samba-pack",
        "statusCode": 200
      }
    },
    {
      "store": "Lifestyle",
      "product_title": "Adidas Samba Classic Blanco Puro",
      "product_url": "https://www.lifestyle.cl/producto/adidas-samba-classic",
      "image_url": "https://lh3.googleusercontent.com/shopping?q=adidas+samba&tbm=shop&...w=200",
      "price_clp": 58890,
      "sizes_available": [],
      "last_checked_at": "2026-01-15 10:30:45",
      "validation": {
        "ok": true,
        "reason": "Real data from serpapi_shopping",
        "finalUrl": "https://www.lifestyle.cl/producto/adidas-samba-classic",
        "statusCode": 200
      }
    }
  ],
  "empty_state": {
    "show": false,
    "message": ""
  },
  "validationSummary": {
    "total": 5,
    "valid": 5,
    "invalid": 0
  },
  "provider": "serpapi",
  "search_log": {
    "serpapi_shopping": {
      "found": 5,
      "validated": 5,
      "valid": 5,
      "rejected": 0
    },
    "serpapi_organic": {
      "found": 0,
      "validated": 0,
      "valid": 0,
      "rejected": 0
    }
  }
}
```

## Lo que ve el Usuario en la UI

**Búsqueda:** "Adidas Samba"

**Resultado:**

```
┌─────────────────────────────────────────────────────┐
│ Adidas Samba OG Blanco Negro                        │
│ ┌─────────────────────────────────────────────────┐ │
│ │      [IMAGEN REAL DE GOOGLE SHOPPING]           │ │
│ │      mostrando zapatilla negra y blanca         │ │
│ └─────────────────────────────────────────────────┘ │
│ Tienda: Falabella                                   │
│ Precio: CLP $59.990                                 │
│ [VER EN TIENDA]                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Adidas Samba Mujer Blanco                           │
│ ┌─────────────────────────────────────────────────┐ │
│ │      [IMAGEN REAL DE GOOGLE SHOPPING]           │ │
│ │      mostrando zapatilla blanca mujer           │ │
│ └─────────────────────────────────────────────────┘ │
│ Tienda: Ripley                                      │
│ Precio: CLP $54.990                                 │
│ [VER EN TIENDA]                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Adidas Samba Azul Marino                            │
│ ┌─────────────────────────────────────────────────┐ │
│ │      [IMAGEN REAL DE GOOGLE SHOPPING]           │ │
│ │      mostrando zapatilla azul marino            │ │
│ └─────────────────────────────────────────────────┘ │
│ Tienda: Paris                                       │
│ Precio: CLP $62.990                                 │
│ [VER EN TIENDA]                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Adidas Samba + Medias Deportivas                    │
│ ┌─────────────────────────────────────────────────┐ │
│ │      [IMAGEN REAL DE GOOGLE SHOPPING]           │ │
│ │      mostrando bundle zapatilla + medias        │ │
│ └─────────────────────────────────────────────────┘ │
│ Tienda: Linio                                       │
│ Precio: CLP $67.990                                 │
│ [VER EN TIENDA]                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Adidas Samba Classic Blanco Puro                    │
│ ┌─────────────────────────────────────────────────┐ │
│ │      [IMAGEN REAL DE GOOGLE SHOPPING]           │ │
│ │      mostrando zapatilla blanca clásica         │ │
│ └─────────────────────────────────────────────────┘ │
│ Tienda: Lifestyle                                   │
│ Precio: CLP $58.890                                 │
│ [VER EN TIENDA]                                     │
└─────────────────────────────────────────────────────┘
```

## Logs del Backend

Durante la búsqueda, verás:

```
[Search] q="adidas samba", provider=SerpAPI

[SerpAPI Search] Starting search for "Adidas Samba"
[SerpAPI Search] Using SerpAPI
[SerpAPI Search] Normalized: "adidas samba"
[SerpAPI Search] Trend match: true

[SerpAPI Search] Calling SerpAPI for "adidas samba" (country: cl)
[SerpAPI] Searching Shopping: "Adidas Samba"
[SerpAPI] Shopping: Found 5, Valid 5, Rejected 0

[SerpAPI Search] SerpAPI stats: {
  serpapi_total_requested: 1,
  serpapi_shopping_found: 5,
  serpapi_shopping_valid: 5,
  serpapi_shopping_rejected: 0,
  serpapi_organic_found: 0,
  serpapi_organic_valid: 0,
  serpapi_organic_rejected: 0,
  total_valid: 5
}

[SerpAPI Search] Complete: 5 results returned
```

## Diferencias Clave vs Antes

### Antes (Scraping Directo)
```
❌ Tiempo: 30-60 segundos
❌ Errores: HTTP 403 Forbidden
❌ Logs: "Found 12 links but only 0 had real images"
❌ Usuario: "No encontramos resultados"
```

### Ahora (SerpAPI)
```
✅ Tiempo: 1-3 segundos
✅ Errores: 0
✅ Logs: "Shopping: Found 5, Valid 5"
✅ Usuario: Ve 5 imágenes reales + URLs reales
```

## Cómo Probar Localmente

### 1. Configurar API Key

```bash
# En la raíz del proyecto
echo "SERPAPI_API_KEY=tu_clave_aqui" >> .env
```

### 2. Reiniciar Backend

```bash
cd backend
npm run dev
```

### 3. Buscar en la UI

Ir a http://localhost:3000 y buscar "Adidas Samba"

### 4. Verificar Respuesta

```bash
curl -s http://localhost:8000/api/search?q=adidas%20samba | jq '.results | length'
# Debería mostrar: 5
```

### 5. Verificar Imágenes

```bash
curl -s http://localhost:8000/api/search?q=adidas%20samba | jq '.results[0].image_url'
# Debería mostrar URL válida de imagen
```

## Notas

- Las imágenes vienen de Google Shopping, no de las tiendas directamente
- Los URLs son reales y redirigen a la página de producto en la tienda
- Los precios se extraen si vienen en la respuesta de Google Shopping
- Si una búsqueda no tiene resultados en Shopping, fallback a Google search orgánico
- Solo se retornan items con AMBOS: image_url Y product_url (nunca inventados)
