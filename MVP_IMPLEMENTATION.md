# MVP: Shopping Aggregator con Bing Web Search

## Introducción

Este es un **MVP estricto** de un agregador de compras que descubre URLs reales de tiendas chilenas usando Bing Web Search como fuente de descubrimiento.

**Características clave:**
- ✅ SOLO imágenes reales (extraídas de og:image)
- ✅ SOLO links verificados (status 200 final)
- ✅ SOLO productos con canonical URL
- ✅ Bing Web Search como fuente de descubrimiento
- ✅ Validación estricta por tienda

## Arquitectura

### Backend (MVP Mode)

#### 1. **Bing Web Search Discovery** (`utils/bingSearch.ts`)
```typescript
// Para cada tienda:
// Query: "<modelo_normalizado> site:<dominio_tienda>"
// Recuperar: top 10 URLs por tienda
```

#### 2. **Validación Estricta** (`utils/urlValidator.ts`)
```typescript
// Requisitos:
// ✓ Dominio en whitelist de tiendas chilenas
// ✓ URL parece página de producto
// ✓ HTTP HEAD/GET → status 200 final
// ✓ Seguir redirects y validar dominio final
```

#### 3. **Extracción de Metadatos** (`utils/extractProductMeta.ts`)
```typescript
// Extrae SOLO si existen:
// - og:image (imagen real del producto)
// - canonical URL o og:url
// - JSON-LD price (optional)
// - Tallas disponibles (optional)
```

#### 4. **Búsqueda MVP** (`routes/search.ts`)
```typescript
async function searchMVP(query) {
  1. Normalizar y validar query
  2. Matched contra catálogo de tendencias
  3. Para cada tienda:
     - Bing search: "<modelo> site:<dominio>"
     - Fallback a SearchProvider si Bing vacío
     - Validar cada URL
     - Extraer metadatos
     - RECHAZAR si no tiene og:image o canonical URL
  4. Retornar solo resultados válidos
}
```

### Frontend

- **SearchResults**: Muestra cards por tienda
  - Imagen real (og:image)
  - Título del producto
  - Precio (si disponible)
  - Tallas disponibles
  - Link verificado a la tienda
  - Fecha de última verificación
  - Empty state honesto si no hay resultados

## Configuración

### Variables de Entorno (`.env`)

```env
# Server
PORT=8000
NODE_ENV=development

# APIs (opcional, fallback a SearchProvider si no están configuradas)
BING_SEARCH_API_KEY=<your-bing-key>
SERPAPI_API_KEY=<your-serpapi-key>

# MVP Mode (strict validation)
MVP_MODE=true
```

### Obtener API Keys

#### Bing Web Search API
1. https://portal.azure.com
2. Create "Search Services" → "Bing Search APIs"
3. Copy API Key to `.env`

#### SerpAPI (fallback)
1. https://serpapi.com
2. Sign up y obtener API key
3. Copy to `.env`

## Tiendas Soportadas (Whitelist Chile)

```typescript
const STORE_DOMAINS = {
  'Nike': 'nike.com',
  'Adidas': 'adidas.com',
  'Puma': 'puma.com',
  'New Balance': 'newbalance.com',
  'Falabella': 'falabella.com',
  'Ripley': 'ripley.cl',
  'Paris': 'paris.cl',
  'Linio': 'linio.cl',
  'Lifestyle': 'lifestyle.cl',
  'Xtreme': 'xtreme.cl',
};
```

## Ejecución

### Desarrollo

```bash
# Terminal 1: Backend
cd backend
npm install
npm run dev
# Escucha en http://localhost:8000

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
# Abre http://localhost:3000
```

### Búsqueda de Ejemplo

```bash
# Búsqueda:
curl "http://localhost:8000/api/search?q=Nike+Air+Max+90"

# Respuesta MVP:
{
  "query": "Nike Air Max 90",
  "normalized_query": "nike air max 90",
  "trend_match": {
    "matched": true,
    "brand": "Nike",
    "model": "Air Max 90"
  },
  "results": [
    {
      "store": "Falabella",
      "product_title": "Nike Air Max 90",
      "product_url": "https://falabella.com/...",
      "price_clp": 89900,
      "image_url": "https://falabella.com/...(og:image)",
      "sizes_available": ["35", "36", "37", ...],
      "validation": {
        "ok": true,
        "reason": "Valid product with real image (HTTP 200)"
      }
    },
    // ... más tiendas
  ],
  "empty_state": {
    "show": false,
    "message": ""
  },
  "validationSummary": {
    "total": 15,
    "valid": 4,
    "invalid": 11
  }
}
```

## Pipeline de Validación (MVP)

```
URL Candidate (Bing Search)
    ↓
[1] Validación de Formato
    ↓ OK
[2] Whitelist de Dominio
    ↓ OK
[3] ¿Parece página de producto?
    ↓ OK
[4] HTTP GET/HEAD → status 200?
    ↓ OK
[5] ¿Seguir redirects → mismo dominio?
    ↓ OK
[6] Extraer og:image
    ↓ ¿Existe?
[7] Extraer canonical URL
    ↓ ¿Existe?
[8] ✅ VALID RESULT
    → Mostrar con imagen real
```

## Lógica de Rechazo

Un resultado es rechazado si:

| Razón | Paso | Acción |
|-------|------|--------|
| No es URL válida | 1 | Descartar |
| Dominio no en whitelist | 2 | Descartar |
| URL parece genérica | 3 | Descartar |
| Status != 200 | 4 | Descartar |
| Redirect a otro dominio | 5 | Descartar |
| No tiene og:image | 6 | **Descartar (MVP)** |
| No tiene canonical URL | 7 | **Descartar (MVP)** |

## Respuestas Honestas (Empty State)

Si no hay resultados:

```json
{
  "results": [],
  "empty_state": {
    "show": true,
    "message": "Found 8 links for 'Nike Jordan 1' but only 0 had real product images. Try another search."
  },
  "validationSummary": {
    "total": 8,
    "valid": 0,
    "invalid": 8
  }
}
```

## Logs y Debugging

### Backend Logs

```
[MVP Search] Starting search for "Nike Air Max 90" using Bing discovery
[MVP Search] Normalized: "nike air max 90"
[MVP Search] Trend match: true
[MVP Search] Falabella: Bing discovery for "nike air max 90 site:falabella.com"
[MVP Search] Falabella: Found 5 candidates
[MVP Search] Falabella: Validating https://falabella.com/product/123456
[MVP Search] Falabella: VALID - Has real image and canonical URL
[MVP Search] Falabella: ACCEPTED - Nike Air Max 90
[MVP Search] Complete: 3 results, 25 found, 22 with images
```

### Validation Log Endpoint

```bash
# Ver log de validaciones (debug)
curl "http://localhost:8000/api/search/validation-log"
```

## Datos Extraídos

### Por Resultado Válido

```typescript
interface SearchResult {
  store: string;                    // "Falabella"
  product_title: string;            // "Nike Air Max 90"
  product_url: string;              // canonical URL
  price_clp?: number;               // JSON-LD price
  sizes_available: string[];        // ["35", "36", ...]
  image_url: string;                // og:image URL
  last_checked_at: string;          // "2026-01-15 14:30:45"
  validation: {
    ok: true;
    reason: string;
    finalUrl: string;
    statusCode: 200;
  };
}
```

## Testing Manual

```bash
# 1. Búsqueda simple
curl "http://localhost:8000/api/search?q=Adidas+Stan+Smith"

# 2. Búsqueda con modelo específico
curl "http://localhost:8000/api/search?q=Nike+Jordan+1+Retro&size=42"

# 3. Búsqueda que no existe (empty state)
curl "http://localhost:8000/api/search?q=Marca+Inexistente+ABC123"

# 4. Health check
curl "http://localhost:8000/api/health"
```

## Próximas Iteraciones

- [ ] Agregar más tiendas
- [ ] Implementar caché de resultados
- [ ] Comparador de precios históricos
- [ ] Notificaciones de cambio de precio
- [ ] Rating de tiendas por confiabilidad
- [ ] Filtros avanzados (precio, talla, disponibilidad)
