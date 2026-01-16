# Implementación: URLs Reales y Validadas para MVP

## Resumen de Cambios

Este documento detalla la implementación de validación obligatoria de URLs para asegurar que SOLO se muestren links reales y verificables en Comparatillas.

---

## 1. Módulo Validador (`backend/src/utils/urlValidator.ts`)

### Características Principales

- **Validación de Formato**: Rechaza URLs vacías, placeholders (example.com, localhost), protocolos prohibidos (javascript:, data:)
- **Whitelist de Dominios**: Solo permite dominios configurables (Nike, Adidas, Puma, New Balance, y retailers chilenos)
- **Verificación HTTP**: HEAD request con seguimiento de redirects; si falla, intenta GET
- **Extracción de URL Canónica**: Busca `canonical` link o `og:url` en la página HTML
- **Rechazo de Páginas Genéricas**: Detecta y rechaza URLs que apunten a categorías, búsquedas o home
- **Logging y Telemetría**: Registra todas las validaciones con motivo de rechazo

### Interfaz Pública

```typescript
interface ValidationResult {
  ok: boolean;              // true si la URL es válida
  finalUrl?: string;        // URL final después de redirects
  reason: string;           // Motivo de validación (éxito o fallo)
  statusCode?: number;      // HTTP status code
  redirectChain?: string[]; // (futuro) cadena de redirects
}

const validator = getValidator(config?: UrlValidatorConfig);
const result = await validator.validate(url: string);
```

### Ejemplo de Uso

```typescript
import { getValidator } from './utils/urlValidator';

const validator = getValidator({
  whitelist: ['nike.com', 'adidas.com', 'falabella.com'],
  timeout: 10000,
});

const result = await validator.validate('https://www.nike.com/w/mens-shoes-abc123');

if (result.ok) {
  console.log(`✓ URL válida: ${result.finalUrl}`);
  // Usar result.finalUrl para guardar en BD
} else {
  console.log(`✗ URL rechazada: ${result.reason}`);
  // No mostrar CTA al usuario
}
```

---

## 2. Extractor de Productos (`backend/src/scrapers/productExtractor.ts`)

Módulo auxiliar que:

- Busca un producto en una tienda mediante su API de búsqueda
- Extrae URLs reales navegando a la página del producto
- Obtiene canonical URL o og:url desde el HTML
- Extrae imagen del producto, precio y tallas disponibles

### Funciones Exportadas

```typescript
// Buscar producto en una tienda
async function searchProductOnStore(
  storeName: string,
  brand: string,
  model: string,
  storeSearchUrl: string
): Promise<string | null>

// Obtener detalles de un producto desde una URL
async function fetchProductDetails(productUrl: string): Promise<Partial<ScrapedProduct>>

// Extraer URL canónica desde HTML
function extractRealProductUrl(html: string, currentUrl: string): string
```

---

## 3. Integración en Rutas de Búsqueda

### Endpoint: `GET /api/search?q=Nike`

**Respuesta Nueva (Estructurada)**

```json
{
  "query": "Nike 327",
  "results": [
    {
      "store": "Nike",
      "product_title": "Nike Air Max 90",
      "product_url": "https://www.nike.com/w/air-max-90-shoes-abc123",
      "price_clp": 129990,
      "sizes_available": ["6", "7", "8", "9", "10", "11", "12"],
      "image_url": "https://cdn.nike.com/images/air-max-90.jpg",
      "last_checked_at": "2026-01-14T10:30:00Z",
      "validation": {
        "ok": true,
        "reason": "Valid product URL",
        "finalUrl": "https://www.nike.com/w/air-max-90-shoes-abc123",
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
    "valid": 3,
    "invalid": 2
  }
}
```

### Cambios en Scrapers

Todos los scrapers (Nike, Adidas, Puma, New Balance) ahora:

1. Buscan el producto en la tienda
2. Extraen la URL real de la página del producto
3. Guardan la URL canónica en la BD (no URLs genéricas)
4. Registran: título real, precio, tallas, imagen

**Antes:**
```typescript
// Hardcoded URL genérica
await runInsert([...], [..., 'https://www.nike.com', ...]);
```

**Después:**
```typescript
// URL real extraída de la página del producto
const productDetails = await fetchProductDetails(productUrl);
await runInsert([...], [..., productDetails.product_url, ...]);
```

---

## 4. Cambios en Frontend

### Componente SearchResults Actualizado

- **Grid Layout**: Tarjetas por tienda (no tabla)
- **Validación Visible**: Badge "✓ Verificado" o "✗ No verificado"
- **CTA Condicional**: Solo muestra botón "Ver oferta" si `validation.ok === true`
- **Motivo de Rechazo**: Muestra debajo del botón por qué se rechazó la URL
- **Fallback de Imagen**: No muestra imagen si `image_url` falla

### Estilos Nuevos (results.css)

```css
.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.store-card {
  /* Tarjeta por tienda */
  flex-direction: column;
}

.validation-badge {
  background-color: #d4edda; /* Verde para verificado */
  color: #155724;
}

.cta-button {
  /* Solo habilitado si validation.ok */
}

.cta-disabled {
  background-color: #e0e0e0;
  cursor: not-allowed;
}
```

---

## 5. Ejemplo de Logs de Validación

### Casos Comunes de Rechazo

```
✗ URL is empty
✗ URL is a placeholder/example domain (example.com found)
✗ URL uses prohibited protocol
✗ Domain 'random-store.cl' not in whitelist
✗ Redirect to non-whitelisted domain: third-party-cdn.com
✗ HTTP 404 response
✗ URL points to generic/category page
✗ HTTP request failed: ECONNREFUSED
```

### Telemetría

```typescript
const validator = getValidator();

// Obtener historial de validaciones
const log = validator.getValidationLog();
// [
//   {
//     url: "https://www.nike.com/w/...",
//     result: { ok: true, reason: "Valid product URL", ... },
//     timestamp: "2026-01-14T10:30:00Z"
//   },
//   ...
// ]

// Resumen de fallos por motivo
const summary = validator.getFailureSummary();
// {
//   "Domain not in whitelist": 5,
//   "URL points to generic/category page": 3,
//   "HTTP 404 response": 2
// }
```

---

## 6. Tests Básicos

Se incluyen 10 casos de prueba en `backend/src/utils/urlValidator.test.ts`:

1. **Empty URL** → Rechaza ✓
2. **Placeholder domain (example.com)** → Rechaza ✓
3. **Localhost** → Rechaza ✓
4. **JavaScript protocol** → Rechaza ✓
5. **Hash-only URL** → Rechaza ✓
6. **Non-whitelisted domain** → Rechaza ✓
7. **Invalid URL format** → Rechaza ✓
8. **Real Nike URL** → Verifica con red (opcional) ✓
9. **Validation log functionality** → Registra correctamente ✓
10. **Failure summary** → Agrupa motivos de rechazo ✓

### Ejecutar Tests

```bash
cd backend
npm run test:urls
# o
ts-node src/utils/urlValidator.test.ts
```

---

## 7. Migración de Datos

Si hay URLs antiguas (genéricas) en la BD, se pueden:

1. **Dejarlas como están**: El validador las rechazará automáticamente en tiempo de búsqueda
2. **Actualizar la BD**: Ejecutar scraping manual con nuevos URLs reales
3. **Marcar como "deprecated"**: Agregar flag `is_valid` en tabla listings

Recomendación: Ejecutar scraping completo una vez que el MVP esté en vivo.

---

## 8. Configuración

### Whitelist Predeterminado

```typescript
const DEFAULT_WHITELIST = [
  'nike.com',
  'adidas.com',
  'puma.com',
  'newbalance.com',
  'falabella.com',
  'ripley.cl',
  'jumbo.cl',
  'paris.cl',
  'linio.cl',
  'lifestyle.cl',
  'xtreme.cl',
];
```

### Agregar Nuevos Dominios

```typescript
const validator = getValidator();
validator.updateWhitelist([...DEFAULT_WHITELIST, 'newstore.com']);
```

---

## 9. Flujo Completo: De Búsqueda a Resultado

```
Usuario busca "New Balance 327"
    ↓
GET /api/search?q=New Balance 327
    ↓
Query BD: encontrar productos coincidentes
    ↓
Para cada listing:
  - Obtener URL almacenada
  - Llamar validator.validate(url)
    ↓ (en paralelo)
  - Si ok=true: incluir en resultados
  - Si ok=false: registrar motivo de rechazo
    ↓
Retornar { results: [], empty_state: {}, validationSummary: {} }
    ↓
Frontend recibe respuesta
    ↓
Para cada resultado válido:
  - Renderizar tarjeta con precio, tallas, imagen
  - Mostrar botón "Ver oferta" (válido) o "Enlace no disponible" (inválido)
    ↓
Usuario ve solo URLs reales verificadas ✓
```

---

## 10. Próximos Pasos (Post-MVP)

- [ ] Persistir resultados de validación en tabla `validation_cache`
- [ ] Ejecutar validaciones en background jobs (no en request)
- [ ] Mostrar analytics: % de URLs válidas por tienda
- [ ] Notificar a scrapers si una tienda tiene < 50% URLs válidas
- [ ] Implementar retry logic con exponential backoff
- [ ] Soportar precios en CLP (convertir si es necesario)

---

## Entregables Completados

✓ Módulo `validateRealProductUrl` (urlValidator.ts)
✓ Integración en endpoint de búsqueda
✓ Ajuste de scrapers para extraer URLs reales
✓ Output estructurado con info de validación
✓ UI actualizada (grid de tarjetas por tienda)
✓ Ejemplo de logs de validación
✓ Tests básicos (10 casos)
✓ Documentación completa

---

## Contacto / Dudas

Para questions sobre la validación o integración, revisar:
- `backend/src/utils/urlValidator.ts` - Lógica principal
- `backend/src/routes/search.ts` - Integración
- `backend/src/utils/urlValidator.test.ts` - Ejemplos de uso
