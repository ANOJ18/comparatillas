# 🚀 Migración a Apify: Arquitectura Completa

## 📊 Problema Original → Solución

### ❌ Antes (Scraping Directo)
```
Frontend
  ↓
Backend Express (/search endpoint)
  ↓
Scrapers (Puppeteer/Cheerio) → NIKE, ADIDAS, PUMA
  ↓
Problemas:
  - 403 Forbidden (tiendas detectan bots)
  - Lentitud (parsing HTML complejo)
  - Mantenimiento (cambios de DOM rompen scrapers)
  - Data falsa (si no se scrapeaba, se inventaba)
```

### ✅ Ahora (Apify)
```
Frontend
  ↓
Supabase Edge Function (/apify-search)
  ↓
Apify API (Actor que scrapeó profesionalmente)
  ↓
Ventajas:
  - ✅ Sin 403 (Apify maneja IPs rotativas)
  - ✅ Datos estructurados y confiables
  - ✅ Polling + Dataset (espera a datos reales)
  - ✅ No se inventa nada (empty state honesto)
```

---

## 🏗️ Componentes Implementados

### 1. **Edge Function: `/supabase/functions/apify-search/index.ts`**

**Responsabilidades:**
- Validar query contra TREND_CATALOG
- Llamar a Apify Actor con input correcto
- Hacer polling del dataset con timeout
- Mapear items a SearchResult
- Aplicar whitelist de tiendas

**Entrada:**
```json
{
  "query": "Nike Air Force 1",
  "country": "CL"
}
```

**Salida:**
```json
{
  "query": "Nike Air Force 1",
  "trend_match": true,
  "results": [
    {
      "store": "Falabella",
      "product_title": "Nike Air Force 1 '07 Blanco",
      "product_url": "https://...",
      "image_url": "https://...",
      "price_clp": 89990,
      "currency": "CLP",
      "last_checked_at": "2026-01-15T10:32:45Z"
    }
  ],
  "empty_state": {
    "show": false,
    "message": ""
  }
}
```

### 2. **Validación de Tendencias**

```typescript
// Solo permite búsquedas de modelos REALES en catálogo
const TREND_BRANDS = ["Nike", "Adidas", "Puma", "New Balance", ...];
const TREND_KEYWORDS = ["air force", "air max", "jordan", ...];

validateAgainstTrendCatalog("Nike Air Force 1") // ✅ true
validateAgainstTrendCatalog("zapatillas xyz") // ❌ false → empty state
```

### 3. **Whitelist de Tiendas**

```typescript
const STORE_WHITELIST = {
  "falabella.com": "Falabella",
  "ripley.cl": "Ripley",
  "paris.cl": "Paris",
  "linio.cl": "Linio",
  "lifestyle.cl": "Lifestyle",
  "xtreme.cl": "Xtreme",
  "sportline.cl": "Sportline",
  "jumbo.cl": "Jumbo"
};

// Solo URLs de estas tiendas se incluyen
```

### 4. **Polling del Dataset**

```typescript
async function fetchDatasetItems(
  runId: string,
  maxAttempts: number = 15,
  delayMs: number = 2000
): Promise<ApifyDatasetItem[]> {
  // Intenta 15 veces cada 2s (máx 30s)
  // Si encuentra items, los retorna
  // Si timeout, retorna []
}
```

**Flujo:**
```
Llamar Apify Actor
  ↓ Retorna { runId, datasetId }
  ↓
Polling (cada 2s):
  ├─ ¿Dataset tiene items?
  │  └─ Sí → obtener items, BREAK
  │  └─ No → esperar 2s, reintentar
  │
  └─ Timeout después de 30s → retornar []
```

### 5. **Mapeo de Items**

```typescript
interface ApifyDatasetItem {
  productTitle?: string;
  url?: string;
  price?: number | string;
  image?: string;
  // ... otros campos
}

// Solo incluir si:
// - Tiene URL ✅
// - URL es de tienda whitelistada ✅
// - Tiene título ✅
// - Imagen y precio: opcionales (UI maneja)

function mapItemToResult(item: ApifyDatasetItem): SearchResult | null {
  if (!item.url) return null; // Rechazar
  if (!mapStoreFromUrl(item.url)) return null; // No whitelisted
  if (!item.productTitle) return null; // Rechazar
  
  return {
    store,
    product_title: item.productTitle,
    product_url: item.url,
    image_url: item.image, // puede ser undefined
    price_clp: extractPrice(item), // puede ser undefined
    currency: "CLP",
    last_checked_at: new Date().toISOString()
  };
}
```

### 6. **Frontend Integration: `/frontend/src/services/apifySearch.ts`**

```typescript
// Hook React para búsqueda
const { results, loading, search, emptyState } = useApifySearch();

// Buscar
await search("Nike Air Force 1");

// Render:
// - Si emptyState.show === true → mostrar mensaje honesto
// - Si results.length > 0 → mostrar tarjetas con datos
// - Si price_clp undefined → no mostrar precio (sin inventar)
// - Si image_url undefined → no mostrar imagen (sin placeholder falso)
```

---

## 📋 Setup Checklist

### Pre-requisitos
- [ ] Cuenta Apify (https://apify.com)
- [ ] Proyecto Supabase (https://supabase.com)
- [ ] CLI de Supabase instalado

### Pasos

1. **Obtener credenciales Apify**
   ```
   Dashboard → Account → Integrations → API
   APIFY_TOKEN: xxx...
   APIFY_ACTOR_ID: yyy...
   ```

2. **Seleccionar Actor en Apify**
   - Opción A: Usar Actor existente de marketplace
   - Opción B: Crear custom Actor con input: query, country, storeDomains
   - Nota: El Actor debe retornar items con: productTitle, url, price, image

3. **Deploy Edge Function**
   ```bash
   cd supabase
   supabase login
   supabase functions deploy apify-search --project-id YOUR_PROJECT_ID
   ```

4. **Configurar variables de entorno**
   - Supabase Dashboard → Project Settings → Edge Function Secrets
   - APIFY_TOKEN
   - APIFY_ACTOR_ID

5. **Actualizar Frontend**
   ```bash
   # .env.local del frontend
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGc...
   ```

6. **Test**
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   
   # Terminal 3: Test endpoint
   curl -X POST 'http://localhost:3000/api/search' \
     -H 'Content-Type: application/json' \
     -d '{"query": "Nike Air Force 1"}'
   ```

---

## 🔄 Comparación: Antes vs Ahora

| Aspecto | Antes (Scraping Directo) | Ahora (Apify) |
|---------|------------------------|---------------|
| **Protocolo** | Puppeteer/Cheerio | Apify API + Polling |
| **403 Errors** | ❌ Frecuentes | ✅ Resuelto por Apify |
| **Data Real** | ❌ A veces falsa | ✅ Siempre verificada |
| **Velocidad** | Lenta (1-2 min) | Rápida (5-30s polling) |
| **Escalabilidad** | Limitada (IPs) | Profesional (Apify) |
| **Mantenimiento** | Alto (DOM changes) | Bajo (Apify actualiza) |
| **Empty State** | Falso (datos inventados) | Honesto (no encontrado) |
| **Costo** | 0 (servidor propio) | $ (créditos Apify) |

---

## 🧪 Testing

### Unit Tests
```bash
# En supabase/functions/apify-search/apify-search.test.ts
deno test --allow-net apify-search.test.ts
```

**Casos cubiertos:**
- ✅ Validación de tendencias
- ✅ Extracción de dominio
- ✅ Mapeo de store
- ✅ Parsing de precios
- ✅ Mapeo de items (válidos y rechazados)
- ✅ Integración con Apify API

### Manual Testing
```bash
# Test en desarrollo
curl -X POST 'http://localhost:3000/api/search' \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "Nike Air Force 1",
    "country": "CL"
  }'
```

**Casos a verificar:**
1. Búsqueda válida → resultados reales
2. Búsqueda no en tendencia → empty state honesto
3. Trend match pero sin resultados → empty state
4. Error de Apify → fallback a local API
5. Sin image_url → UI renderiza sin imagen
6. Sin price_clp → UI renderiza sin precio

---

## 📊 Ejemplos de Respuesta

### ✅ Éxito: Nike Air Force 1
Ver: `backend/src/utils/apifyResponseExamples.ts` → `EXAMPLE_SEARCH_SUCCESS`

### ❌ No en Tendencia
```json
{
  "query": "zapatillas xyz",
  "trend_match": false,
  "results": [],
  "empty_state": {
    "show": true,
    "message": "Este modelo no está en nuestro catálogo..."
  }
}
```

### 🔍 Trend Match pero sin resultados
```json
{
  "query": "Adidas Ultraboost 2030",
  "trend_match": true,
  "results": [],
  "empty_state": {
    "show": true,
    "message": "No encontramos este modelo en las tiendas participantes."
  }
}
```

### ⚠️ Datos Parciales (sin image o sin price)
Ver: `backend/src/utils/apifyResponseExamples.ts` → `EXAMPLE_PARTIAL_DATA`

---

## 🚨 Troubleshooting

| Problema | Causa | Solución |
|----------|-------|----------|
| Error 401 | Token inválido | Verificar APIFY_TOKEN en Supabase secrets |
| Error 404 | Actor ID no existe | Verificar APIFY_ACTOR_ID es válido |
| Empty results | Apify timeout | Aumentar maxAttempts o delayMs |
| No trend match | Query no en catálogo | Validar TREND_KEYWORDS |
| URL de tienda desconocida | No whitelistada | Agregar a STORE_WHITELIST |

---

## 📈 Próximos Pasos

1. **Caché de resultados**
   - Guardar en Supabase DB con TTL
   - Implementar cache-first strategy

2. **Analytics**
   - Trackear queries más buscadas
   - Monitorear trend-match ratio
   - Alertas si tasa de éxito baja

3. **Optimizaciones**
   - Compilar TREND_CATALOG a trie para búsqueda rápida
   - Implementar fuzzy matching
   - Agregar sinónimos de modelos

4. **Apify Custom Actor** (opcional)
   - Crear Actor propio si Actor existente no cumple requisitos
   - Input: { query, country, stores[] }
   - Output: { productTitle, url, price, image, ... }

---

## 📚 Archivos Clave

```
Comparatillas-proyecto/
├── supabase/
│   ├── functions/
│   │   ├── apify-search/
│   │   │   ├── index.ts ⭐ Edge Function
│   │   │   └── apify-search.test.ts
│   │   └── _shared/
│   │       └── cors.ts
│   ├── config.json
│   └── setup-apify.sh
│
├── backend/
│   └── src/utils/
│       ├── apifySearch.ts ⭐ Client library
│       ├── apifyResponseExamples.ts
│       └── trendCatalog.ts (actualizado)
│
├── frontend/
│   └── src/services/
│       ├── apifySearch.ts ⭐ React integration
│       └── api.ts (actualizado)
│
└── APIFY_EDGE_FUNCTION_GUIDE.md ⭐ Documentación completa
```

---

## ✅ Verificación Final

- [ ] Edge Function deployada en Supabase
- [ ] Variables de entorno configuradas
- [ ] Tests pasando
- [ ] Frontend integrado
- [ ] Búsqueda retorna datos reales
- [ ] Empty states honestos
- [ ] Sin 403 errors
- [ ] Monitoreo configurado

**¡Listo para producción! 🚀**
