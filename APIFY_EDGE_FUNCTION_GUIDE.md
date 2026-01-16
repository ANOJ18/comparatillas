# Apify Search Edge Function - Documentación Completa

## 📋 Resumen

Esta Edge Function de Supabase reemplaza el scraping directo con llamadas a **Apify API**, eliminando problemas de 403 y obteniendo datos REALES de tiendas chilenas.

### Ventajas
- ✅ **Sin 403 errors** - Apify maneja rotación de IPs y headers
- ✅ **Datos estructurados** - Apify retorna datos limpios y validados
- ✅ **Escalabilidad** - Sistema de runs y datasets de Apify
- ✅ **Real data only** - No se inventan URLs ni imágenes

---

## 🔧 Setup

### 1. Configurar Variables de Entorno

Obtén tus credenciales de Apify:
- APIFY_TOKEN: Tu API token de Apify (https://apify.com/account/integrations/api)
- APIFY_ACTOR_ID: El ID del Actor que escanea precios (ej: `kghp8d3H7vZh3ZN7k`)

**Archivo: `.env.local` en Supabase**
```bash
APIFY_TOKEN=YOUR_TOKEN_HERE
APIFY_ACTOR_ID=YOUR_ACTOR_ID_HERE
```

### 2. Deploy a Supabase

```bash
# Instalar CLI de Supabase
npm install -g supabase

# Login a tu proyecto
supabase login

# Deploy la function
supabase functions deploy apify-search --project-id YOUR_PROJECT_ID
```

---

## 📡 API Endpoint

### URL
```
POST https://YOUR_PROJECT.supabase.co/functions/v1/apify-search
```

### Request
```json
{
  "query": "Nike Air Force 1",
  "country": "CL"
}
```

### Response (Éxito)
```json
{
  "query": "Nike Air Force 1",
  "trend_match": true,
  "trend_product": {
    "brand": "Nike",
    "model": "Air Force 1"
  },
  "results": [
    {
      "store": "Falabella",
      "product_title": "Nike Air Force 1 '07 Blanco",
      "product_url": "https://www.falabella.com/falabella-cl/producto/123456",
      "image_url": "https://cdn.falabella.com/img/123456.jpg",
      "price_clp": 89990,
      "currency": "CLP",
      "last_checked_at": "2026-01-15T10:30:00Z"
    },
    {
      "store": "Ripley",
      "product_title": "Nike Air Force 1 Low",
      "product_url": "https://www.ripley.cl/producto/789012",
      "image_url": "https://img.ripley.cl/789012.jpg",
      "price_clp": 94990,
      "currency": "CLP",
      "last_checked_at": "2026-01-15T10:30:00Z"
    }
  ],
  "empty_state": {
    "show": false,
    "message": ""
  },
  "debug": {
    "apify_run_id": "xYzAbC123456",
    "items_fetched": 2
  }
}
```

### Response (Sin Match de Tendencia)
```json
{
  "query": "zapatillas raras x",
  "trend_match": false,
  "results": [],
  "empty_state": {
    "show": true,
    "message": "Este modelo no está en nuestro catálogo de tendencias. Busca modelos populares como Air Force, Stan Smith, Ultraboost, etc."
  }
}
```

### Response (Error)
```json
{
  "error": "Search failed",
  "message": "APIFY_TOKEN not configured"
}
```

---

## 🎯 Flujo de Ejecución

```
1. Usuario busca: "Nike Air Force 1"
   ↓
2. Frontend envía POST a /apify-search
   ↓
3. Edge Function valida contra TREND_CATALOG
   ✅ Match → continúa
   ❌ No match → retorna empty_state
   ↓
4. Llama Apify API para crear RUN
   - Input: { query, country, storeDomains }
   - Retorna: { runId, datasetId }
   ↓
5. Polling al Dataset con exponential backoff
   - Espera 2s entre intentos (máx 15 intentos = 30s)
   - Si dataset tiene items, los obtiene en JSON
   ↓
6. Mapea items a SearchResult
   - Solo incluyendo URLs de tiendas whitelisted
   - Extrae: store, title, url, image, price, timestamp
   ↓
7. Retorna JSON estructurado al frontend
```

---

## 🛡️ Validaciones

### Trend Catalog Check
```typescript
// Valida que la búsqueda sea de un modelo popular
validateAgainstTrendCatalog("Nike Air Force 1") // ✅ true
validateAgainstTrendCatalog("zapatillas xyz raras") // ❌ false
```

### Store Whitelist
```typescript
const STORE_WHITELIST = {
  "falabella.com": "Falabella",
  "ripley.cl": "Ripley",
  "paris.cl": "Paris",
  "linio.cl": "Linio",
  "lifestyle.cl": "Lifestyle",
  "xtreme.cl": "Xtreme",
  "sportline.cl": "Sportline",
  "jumbo.cl": "Jumbo",
};
```
Solo URLs de estas tiendas se incluyen en results.

### Data Quality
- ❌ Sin `product_url` → no incluir
- ❌ Sin `product_title` → no incluir
- ✅ Sin `image_url` → incluir pero sin imagen en UI
- ✅ Sin `price_clp` → incluir pero sin precio en UI

---

## 🐛 Troubleshooting

### Error: APIFY_TOKEN not configured
**Solución:** Configura la variable en Supabase → Project Settings → Edge Function Secrets

### Error: Apify API error (401)
**Solución:** Verifica que APIFY_TOKEN sea válido en https://apify.com/account/integrations/api

### Error: No runId returned from Apify
**Solución:** 
- Verifica APIFY_ACTOR_ID es correcto
- El Actor existe y está publicado
- Tu cuota de Apify no está agotada

### Empty results aunque trend_match es true
- El Actor no encontró productos en las tiendas
- Los URLs retornados no coinciden con whitelist
- Esperar a que Apify actualice su índice

---

## 📊 Monitoreo

### Ver logs en Supabase
```bash
supabase functions logs apify-search --project-id YOUR_PROJECT_ID --tail
```

### Debug info en respuesta
```json
"debug": {
  "apify_run_id": "abc123",  // ID del run en Apify
  "items_fetched": 5          // Cuántos items retornó el dataset
}
```

---

## 🚀 Próximos Pasos

1. **Crear/Seleccionar Apify Actor**
   - Opción A: Usar Actor existente de Apify para scraping de precios
   - Opción B: Crear custom Actor si necesitas datos específicos

2. **Integrar con Frontend**
   ```typescript
   const response = await fetch('/apify-search', {
     method: 'POST',
     body: JSON.stringify({ query: 'Nike Air Force 1', country: 'CL' })
   });
   ```

3. **Caché de resultados** (opcional)
   - Guardar resultados en Supabase database
   - TTL: 12-24 horas por query

4. **Analytics**
   - Trackear queries populares
   - Monitorear tasa de hit/miss

---

## 📝 Notas

- Cada búsqueda crea un RUN en Apify (cuesta créditos)
- Polling máximo 30 segundos
- Si Apify retorna 0 items después de 30s, retorna empty_state honesto
- No se cachea a nivel de Edge Function (todo es fresh)
