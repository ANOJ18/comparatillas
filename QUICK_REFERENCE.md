# 🚀 Quick Start: Validación de URLs en Comparatillas

## En 30 segundos

El sistema ahora **valida automáticamente todas las URLs** antes de mostrarlas:

```
Usuario busca → API valida URLs en paralelo → Muestra solo URLs verificadas → Usuario ve enlaces REALES ✅
```

---

## 5 Archivos Clave

| Archivo | Qué hace |
|---------|----------|
| `backend/src/utils/urlValidator.ts` | Validador central (reutilizable) |
| `backend/src/scrapers/productExtractor.ts` | Extrae URLs reales de productos |
| `backend/src/routes/search.ts` | Integración con búsqueda |
| `frontend/src/components/SearchResults.tsx` | Muestra resultados (CTA condicional) |
| `frontend/src/styles/results.css` | Grid de tarjetas por tienda |

---

## Verificar que Funciona

### Opción 1: Tests
```bash
cd backend
npm run test:urls
# Verás: ✓ PASS x10 tests
```

### Opción 2: API Real
```bash
# El proyecto ya está corriendo en http://localhost:3000
# Búsca "Nike" → verás resultados con validationSummary
```

### Opción 3: Curl
```bash
curl "http://localhost:8000/api/search?q=Nike" | jq '.validationSummary'
# Output: { "total": 5, "valid": 3, "invalid": 2 }
```

---

## Motivos de Rechazo de URLs

| ✗ Rechazada | Razón |
|-----------|-------|
| `` | URL is empty |
| `example.com` | placeholder domain |
| `localhost:3000` | placeholder domain |
| `javascript:alert()` | prohibited protocol |
| `https://unknown.com` | not in whitelist |
| `https://www.nike.com` | generic/category page |
| `https://www.site.com/404` | HTTP 404 response |

---

## Motivos de Aceptación de URLs

| ✓ Aceptada | Razón |
|-----------|-------|
| `https://www.nike.com/w/air-max-90-abc123` | Valid product URL |
| `https://www.adidas.com/zapatillas/ultraboost-21` | Valid + canonical |
| `https://falabella.com/product/nike-123` | Real product URL |

---

## Integración en tu Código

### Validar una URL
```typescript
import { getValidator } from './utils/urlValidator';

const validator = getValidator();
const result = await validator.validate('https://www.nike.com/w/shoes');

if (result.ok) {
  console.log('✓ URL válida:', result.finalUrl);
} else {
  console.log('✗ Rechazada:', result.reason);
}
```

### Ver logs
```typescript
const log = validator.getValidationLog();
const summary = validator.getFailureSummary();
console.log(summary);
// { "Domain not in whitelist": 5, "HTTP 404": 2 }
```

### Agregar dominio
```typescript
validator.updateWhitelist([...existing, 'newstore.com']);
```

---

## Respuesta del API

```json
{
  "query": "Nike 327",
  "results": [
    {
      "store": "Nike",
      "product_url": "https://www.nike.com/w/air-max-90",
      "validation": {
        "ok": true,
        "reason": "Valid product URL"
      }
    }
  ],
  "validationSummary": {
    "total": 5,
    "valid": 3,
    "invalid": 2
  }
}
```

---

## Frontend: Cómo se ve

```
┌──────────────────┐    ┌──────────────────┐
│ Nike             │    │ Adidas           │
│ ✓ Verificado     │    │ ✗ No verificado  │
├──────────────────┤    ├──────────────────┤
│ Air Max 90       │    │ Stan Smith       │
│ CLP 129,990      │    │ CLP 89,990       │
│ Tallas: 6-11     │    │ Tallas: -        │
│                  │    │                  │
│ [Ver oferta]  ✓  │    │ [No disponible]✗ │
└──────────────────┘    └──────────────────┘
```

---

## Whitelist Actual

✅ Nike, Adidas, Puma, New Balance (marcas)
✅ Falabella, Ripley, Jumbo, Paris (retailers Chile)
✅ Linio, Lifestyle, Xtreme

---

## Documentación Completa

- 📖 `VALIDACION_URLS_MVP.md` - Guía técnica (300+ líneas)
- 📊 `RESUMEN_VALIDACION_URLS.md` - Resumen ejecutivo
- 🎯 `ITERACION_COMPLETA_VALIDACION.md` - Estado de la iteración
- 💡 `EJEMPLOS_VALIDACION_URLS.sh` - Ejemplos prácticos

---

## Flujo: De Búsqueda a Resultado

```
1. Usuario escribe "Nike 327" en búsqueda
   ↓
2. GET /api/search?q=Nike%20327
   ↓
3. Backend busca en BD
   ↓
4. Para cada URL encontrada:
   - Llamar validator.validate(url) en paralelo
   ↓
5. Filtrar solo resultados con validation.ok=true
   ↓
6. Retornar { results: [...], validationSummary: {...} }
   ↓
7. Frontend renderiza tarjetas
   - Si validation.ok: mostrar botón "Ver oferta"
   - Si no: mostrar botón deshabilitado con motivo
   ↓
8. Usuario ve solo URLs REALES ✅
```

---

## Casos de Uso

### 1. Búsqueda Normal ✅
```
"Nike 327" → 
  3 URLs válidas encontradas →
  3 resultados mostrados con CTA
```

### 2. Búsqueda con Errores ⚠️
```
"Adidas Ultraboost" →
  5 URLs encontradas, solo 2 válidas →
  2 resultados mostrados +
  "3 enlaces no disponibles" (info)
```

### 3. Búsqueda sin Resultados ❌
```
"Zapatilla Inexistente" →
  0 URLs válidas →
  Empty state: "No encontramos URLs verificadas"
```

---

## Monitoreo

### Ver qué URLs se están rechazando
```typescript
const summary = validator.getFailureSummary();
Object.entries(summary).forEach(([reason, count]) => {
  console.log(`${reason}: ${count} veces`);
});

// Output:
// "Domain not in whitelist": 15
// "URL points to generic/category page": 8
// "HTTP 404 response": 3
```

### Ver historial
```typescript
const log = validator.getValidationLog();
console.table(log.slice(-10)); // Últimas 10 validaciones
```

---

## Próximos Pasos

**Post-MVP (v1.1):**
- [ ] Mover validación a background jobs
- [ ] Caché de validaciones
- [ ] Dashboard de estadísticas
- [ ] Soporte para Puppeteer (JS-heavy sites)

---

## ⚡ TL;DR

**Antes:** URLs genéricas, muchos 404, links "falsos"
**Ahora:** URLs verificadas en tiempo real, solo CTAs válidas
**Resultado:** Confianza del usuario ↑, Tasa de click real ↑

---

**Status:** ✅ LISTO
**Versión:** 1.0.0-MVP
**Fecha:** 14 de enero de 2026
