# 📊 DIAGRAMA DE FLUJO: Apify Integration

## 1. FLUJO GENERAL DE BÚSQUEDA

```
┌─────────────────────────────────────────────────────────────────┐
│                        USUARIO                                  │
│                  Busca: "Nike Air Force 1"                      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FRONTEND (React)                              │
│                  SearchBar Component                            │
│         ① Recibe input y clickea "Buscar"                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              FRONTEND - useApifySearch Hook                      │
│          ② search("Nike Air Force 1") → loading = true           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│            HTTP POST a Supabase Edge Function                   │
│     /functions/v1/apify-search?query=Nike Air Force 1           │
│         {"query": "Nike Air Force 1", "country": "CL"}          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         EDGE FUNCTION (Deno/TypeScript)                         │
│              apify-search/index.ts                              │
│                                                                 │
│    ③ Valida query contra TREND_CATALOG                         │
│       ❌ No match? → retorna empty_state honesto                │
│       ✅ Match? → continúa                                     │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              APIFY API                                          │
│                                                                 │
│    ④ POST /acts/{ACTOR_ID}/runs                                │
│       Input: {                                                  │
│         searchQuery: "Nike Air Force 1",                        │
│         country: "CL",                                          │
│         storeDomains: ["falabella", "ripley", ...]             │
│       }                                                         │
│                                                                 │
│       Response: { id: "runId123", datasetId: "dataset123" }    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         APIFY ACTOR (ejecutando en paralelo)                   │
│                                                                 │
│    ⑤ Scrapeando tiendas chilenas:                              │
│       - Falabella.com                                           │
│       - Ripley.cl                                               │
│       - Paris.cl                                                │
│       - Linio.cl                                                │
│       - etc.                                                    │
│                                                                 │
│       (Esto ocurre MIENTRAS el frontend espera)                │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         EDGE FUNCTION - Polling Dataset                        │
│                                                                 │
│    ⑥ Loop 15 veces (máx 30s):                                  │
│       GET /datasets/{datasetId}                                │
│       ├─ T=0s:   itemCount=0 → wait 2s                         │
│       ├─ T=2s:   itemCount=0 → wait 2s                         │
│       ├─ T=4s:   itemCount=3 → GET /items                      │
│       └─ ✅ Retorna items JSON                                 │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│     EDGE FUNCTION - Mapeo y Validación                         │
│                                                                 │
│    ⑦ Para cada item del dataset:                               │
│       - ✅ Tiene URL? → incluir                                │
│       - ✅ Store whitelistado? → incluir                       │
│       - ✅ Tiene título? → incluir                             │
│       - ⚠️  Imagen? → opcional                                │
│       - ⚠️  Precio? → opcional                                │
│                                                                 │
│       Resultado: array de SearchResult                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         JSON Response → Frontend                                │
│                                                                 │
│    {                                                            │
│      "query": "Nike Air Force 1",                               │
│      "trend_match": true,                                       │
│      "results": [                                               │
│        {                                                        │
│          "store": "Falabella",                                  │
│          "product_title": "Nike Air Force 1 '07",               │
│          "product_url": "https://...",                          │
│          "image_url": "https://...",                            │
│          "price_clp": 89990,                                    │
│          "currency": "CLP",                                     │
│          "last_checked_at": "2026-01-15T10:32:45Z"              │
│        },                                                       │
│        ...                                                      │
│      ],                                                         │
│      "empty_state": { "show": false }                           │
│    }                                                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│         FRONTEND - Renderización                               │
│                                                                 │
│    ⑧ loading = false                                           │
│       results = [...array de productos]                        │
│       emptyState.show = false                                  │
│                                                                 │
│       Mostrar grid de tarjetas:                                │
│       ┌──────────────────────────┐                             │
│       │ Falabella                │                             │
│       │ [IMAGEN]                 │                             │
│       │ Nike Air Force 1 '07      │                             │
│       │ CLP 89.990               │                             │
│       │ [VER EN FALABELLA →]     │                             │
│       └──────────────────────────┘                             │
└────────────────────────────────────────────────────────────────┘
```

---

## 2. VALIDACIÓN DE TENDENCIAS

```
┌─────────────────────────────────────┐
│ Query: "Nike Air Force 1"           │
└────────────┬────────────────────────┘
             │
             ▼
   ┌─────────────────────────┐
   │ ¿Contiene marca?        │
   │ Nike, Adidas, Puma...   │
   └───┬──────────────────┬──┘
       │ ✅ SÍ            │ ❌ NO
       ▼                 │
   ┌──────────────┐      │
   │ trend_match  │      │
   │ = true       │      │
   └──────────────┘      │
                         ▼
                    ┌──────────────────────┐
                    │ ¿Contiene modelo?    │
                    │ air force, ultraboost│
                    └───┬──────────────┬───┘
                        │ ✅ SÍ        │ ❌ NO
                        ▼              ▼
                    ┌──────────────┐  ┌────────────────────┐
                    │ trend_match  │  │ trend_match = false│
                    │ = true       │  │ → empty_state      │
                    └──────────────┘  │   honesto          │
                                      └────────────────────┘
```

---

## 3. POLLING STRATEGY

```
Timeline de Polling:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

T=0ms    Apify run inicia (asincrónico)
│        POST /acts/actor123/runs → { runId, datasetId }
│
├──→ T=2000ms  Poll #1: GET /datasets/dataset123
│    Respuesta: { itemCount: 0 }
│    → wait 2000ms
│
├──→ T=4000ms  Poll #2: GET /datasets/dataset123
│    Respuesta: { itemCount: 0 }
│    → wait 2000ms
│
├──→ T=6000ms  Poll #3: GET /datasets/dataset123
│    Respuesta: { itemCount: 0 }
│    → wait 2000ms
│
├──→ T=8000ms  Poll #4: GET /datasets/dataset123
│    Respuesta: { itemCount: 0 }
│    → wait 2000ms
│
├──→ T=10000ms Poll #5: GET /datasets/dataset123
│    Respuesta: { itemCount: 3 }
│    ✅ TIENE ITEMS! → GET /items
│    → Retornar resultados
│
├──→ T=30000ms Timeout (máximo 15 intentos)
│    → Retornar empty array si no hay items
│
└──→ FIN (responder al frontend)


Parámetros configurables:
- maxAttempts: 15  (total intentos)
- delayMs: 2000    (esperar entre intentos)
- Total time: ~30 segundos máximo
```

---

## 4. MAPEO DE ITEMS (Data Quality)

```
Item del Dataset Apify:
┌─────────────────────────────────────────┐
│ {                                       │
│   productTitle: "Nike Air Force 1 '07" │
│   url: "https://falabella.com/..."    │
│   price: "89.990"                       │
│   image: "https://cdn.falabella..."    │
│ }                                       │
└────────────┬────────────────────────────┘
             │
             ▼
   ┌─────────────────────────────┐
   │ 1. ¿Tiene URL?              │
   │    ├─ ✅ SÍ → continuar      │
   │    └─ ❌ NO → RECHAZAR       │
   └────────────┬────────────────┘
                │
                ▼
   ┌─────────────────────────────────────┐
   │ 2. ¿URL es de tienda whitelistada? │
   │    (falabella, ripley, paris...)    │
   │    ├─ ✅ SÍ → continuar              │
   │    └─ ❌ NO → RECHAZAR               │
   └────────────┬────────────────────────┘
                │
                ▼
   ┌─────────────────────────────┐
   │ 3. ¿Tiene título?           │
   │    ├─ ✅ SÍ → continuar      │
   │    └─ ❌ NO → RECHAZAR       │
   └────────────┬────────────────┘
                │
                ▼
   ┌─────────────────────────────────────┐
   │ 4. ¿Tiene imagen? (OPCIONAL)       │
   │    ├─ ✅ SÍ → incluir image_url      │
   │    └─ ❌ NO → omitir (undefined)    │
   └────────────┬────────────────────────┘
                │
                ▼
   ┌─────────────────────────────────────┐
   │ 5. ¿Tiene precio? (OPCIONAL)       │
   │    ├─ ✅ SÍ → parse a número         │
   │    └─ ❌ NO → omitir (undefined)    │
   └────────────┬────────────────────────┘
                │
                ▼
   ┌────────────────────────────────┐
   │ ✅ INCLUIR EN RESULTADOS      │
   │                                │
   │ SearchResult {                 │
   │   store: "Falabella",         │
   │   product_title: "Nike...",   │
   │   product_url: "https://...", │
   │   image_url?: "https://...",  │
   │   price_clp?: 89990,          │
   │   currency: "CLP",            │
   │   last_checked_at: "ISO8601"  │
   │ }                              │
   └────────────────────────────────┘
```

---

## 5. EMPTY STATES

```
┌────────────────────────────┐
│ Búsqueda completada        │
└────────────┬───────────────┘
             │
      ┌──────┴──────┐
      │             │
      ▼             ▼

   ✅ ÉXITO      ❌ VACÍO
   ─────────────────────
   results.length > 0
   
   Mostrar:              Mostrar:
   - Grid de tarjetas    - Mensaje honesto
   - Cada producto       - Sugerencias
   - CTA a tienda        - Modelos populares
   
   
   └─ Dentro de los dos tipos:
   
      📌 Imagen?: SI → mostrar
                   NO → omitir (no inventar)
      
      💰 Precio?: SI → mostrar
                   NO → omitir (no inventar)


Tipos de Empty State:
─────────────────────────

1️⃣  NO TREND MATCH
   "Este modelo no está en nuestro catálogo..."
   (No ni llama a Apify)

2️⃣  TREND MATCH PERO SIN RESULTADOS
   "No encontramos este modelo en las tiendas..."
   (Llamó a Apify pero retornó 0 items)

3️⃣  ERROR EN APIFY
   "Ocurrió un error. Intenta más tarde."
   (Fallback a mensaje genérico)
```

---

## 6. INTEGRACIÓN FRONTEND-BACKEND

```
┌──────────────────────────────────────────────┐
│        React Component                       │
│                                              │
│  const { results, loading, search,           │
│          emptyState } = useApifySearch();    │
│                                              │
│  <form onSubmit={() => search(query)}>       │
│    <input placeholder="Nike Air Force..." /> │
│    <button>Buscar</button>                   │
│  </form>                                     │
│                                              │
│  {loading && <Spinner />}                    │
│  {emptyState.show && <EmptyState />}         │
│  {results.map(r => <ProductCard r={r} />)}  │
└──────────────────────────────────────────────┘
         │
         ├─ import { useApifySearch } from './apifySearch'
         │
         └─→ apifySearch.ts
             ├─ searchWithApify(query, country)
             │  ├─ Llama POST a Supabase Edge Function
             │  └─ Retorna ApifySearchResponse
             │
             ├─ fallback a searchLocalApi() si error
             │
             └─ Hook que maneja state:
                results, loading, error, emptyState
```

---

## 7. ARQUITECTURA COMPLETA

```
                    ┌─────────────────────────────┐
                    │    CLIENTE (Browser)        │
                    │   React + TypeScript        │
                    └─────────────┬───────────────┘
                                  │
                     ┌────────────┴────────────┐
                     │ searchWithApify()       │
                     │ useApifySearch()        │
                     └────────────┬────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │  HTTP POST (HTTPS)        │
                    │  /functions/v1/apify-search
                    └─────────────┬─────────────┘
                                  │
                 ┌────────────────┴────────────────┐
                 │  SUPABASE EDGE FUNCTION        │
                 │  (Deno + TypeScript)           │
                 │                                │
                 │  apify-search/index.ts:        │
                 │  - Validar query               │
                 │  - Llamar Apify API            │
                 │  - Polling dataset             │
                 │  - Mapear items               │
                 │  - Validar whitelist          │
                 │  - Retornar JSON              │
                 └────────────────┬────────────────┘
                                  │
                 ┌────────────────▼────────────────┐
                 │      APIFY API                 │
                 │  (Cloud Scraping as Service)   │
                 │                                │
                 │  POST /acts/actor/runs         │
                 │  GET /datasets/items           │
                 │  (Poll hasta 30s)              │
                 └────────────────┬────────────────┘
                                  │
                 ┌────────────────▼────────────────┐
                 │   APIFY ACTOR                  │
                 │   (Web Scraper Profesional)    │
                 │                                │
                 │   Scrapeando:                  │
                 │   ├─ Falabella.com             │
                 │   ├─ Ripley.cl                 │
                 │   ├─ Paris.cl                  │
                 │   ├─ Linio.cl                  │
                 │   └─ (más tiendas)             │
                 │                                │
                 │   Retornando dataset con       │
                 │   items: {title, url, img...} │
                 └────────────────────────────────┘
```

---

## 8. TABLA DE TIEMPOS

| Fase | Tiempo | Estado |
|------|--------|--------|
| User input | 0ms | UI responde |
| POST a Edge Function | ~100ms | En tránsito |
| Validación Trend | ~10ms | Ejecutando |
| POST a Apify | ~100ms | En tránsito |
| Apify Actor ejecutando | 1000-5000ms | Background |
| Polling #1 | 2000ms | Esperando |
| Polling #2 | 4000ms | Esperando |
| Polling #3+ | 6000ms+ | Obteniendo |
| GET /items | ~100ms | En tránsito |
| Mapeo en Edge | ~50ms | Ejecutando |
| Response al frontend | ~100ms | En tránsito |
| Render en React | ~100ms | UI actualiza |
| **TOTAL** | **~5-10s promedio** | ✅ Visible |

**Si Apify demora > 30s → retorna empty state honesto**

---

## 9. FLUJO DE ERROR

```
┌──────────────────────┐
│   Error en Apify     │
│ (timeout, 401, etc)  │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Catch en Edge Function               │
│                                      │
│ try {                                │
│   ...código...                       │
│ } catch (error) {                    │
│   console.error(error)               │
│   return {                           │
│     error: "Search failed",          │
│     message: error.message           │
│   }                                  │
│ }                                    │
└──────────┬───────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ Frontend recibe error                │
│                                      │
│ catch (error) {                      │
│   setError(error.message)            │
│   setResults([])                     │
│   setEmptyState({                    │
│     show: true,                      │
│     message: "Intenta más tarde"     │
│   })                                 │
│ }                                    │
└──────────┬───────────────────────────┘
           │
           ▼
┌──────────────────────────────────────┐
│ UI muestra empty state honesto       │
│ ⚠️ "Ocurrió un error..."             │
│                                      │
│ NO inventar datos                    │
│ NO mostrar resultados fake           │
└──────────────────────────────────────┘
```

---

## 10. COMPARACIÓN: ANTES vs AHORA

```
ANTES (Scraping Directo):
┌──────────────────────────────┐
│ Frontend → Backend Express   │
│   ↓                          │
│ Backend → Puppeteer/Cheerio │
│   ↓                          │
│ Direct scraping (403 errors) │
│   ↓                          │
│ BD local (stale data)        │
│   ↓                          │
│ Response → Frontend          │
│   ↓                          │
│ Render (posible datos fake)  │
└──────────────────────────────┘
Problemas:
❌ 403 errors
❌ Slow (1-2 min)
❌ Data inventada (fallback)
❌ Hard to maintain


AHORA (Apify):
┌──────────────────────────────────┐
│ Frontend → Supabase Edge Fn      │
│   ↓                              │
│ Edge Fn → Apify API              │
│   ↓                              │
│ Apify Actor (profesional)        │
│   ↓                              │
│ Polling dataset (real data)      │
│   ↓                              │
│ Mapping + validation (whitelist) │
│   ↓                              │
│ Response → Frontend              │
│   ↓                              │
│ Render (SOLO datos verificados)  │
└──────────────────────────────────┘
Ventajas:
✅ No 403 (Apify maneja)
✅ Fast (5-30s)
✅ Real data (no inventado)
✅ Easy to scale
```

---

**Diagrama actualizado: 15 de enero de 2026 ✅**
