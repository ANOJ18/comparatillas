#!/usr/bin/env bash

# Script de ejemplo: Cómo usar el validador de URLs en Comparatillas

echo "🎯 Ejemplos de Uso - Validador de URLs"
echo "======================================"
echo ""

# Ejemplo 1: Compilar y ejecutar tests
echo "📝 Ejemplo 1: Ejecutar tests de validación"
echo "---"
echo "cd backend"
echo "npm run test:urls"
echo ""

# Ejemplo 2: Usar validador en código
echo "📝 Ejemplo 2: Validar URL en código TypeScript"
echo "---"
cat << 'EOF'
import { getValidator } from './utils/urlValidator';

const validator = getValidator({
  whitelist: ['nike.com', 'adidas.com', 'falabella.com']
});

async function validateAndSearch() {
  const url = 'https://www.nike.com/w/air-max-90-abc123';
  
  const result = await validator.validate(url);
  
  if (result.ok) {
    console.log(`✓ URL válida: ${result.finalUrl}`);
    // Guardar en BD
    db.listings.insert({
      url: result.finalUrl,
      validated_at: new Date(),
      is_valid: true
    });
  } else {
    console.log(`✗ URL rechazada: ${result.reason}`);
    // No guardar, continuar buscando
  }
}
EOF
echo ""

# Ejemplo 3: Ver logs de validación
echo "📝 Ejemplo 3: Obtener telemetría de validación"
echo "---"
cat << 'EOF'
const validator = getValidator();

// Obtener últimas 10 validaciones
const log = validator.getValidationLog().slice(-10);
log.forEach(entry => {
  console.log(`${entry.timestamp}: ${entry.url}`);
  console.log(`  → ${entry.result.ok ? '✓' : '✗'} ${entry.result.reason}`);
});

// Resumen de errores
const summary = validator.getFailureSummary();
Object.entries(summary).forEach(([reason, count]) => {
  console.log(`${reason}: ${count} veces`);
});
EOF
echo ""

# Ejemplo 4: Cómo responde la API
echo "📝 Ejemplo 4: Respuesta del API después de búsqueda"
echo "---"
echo "GET /api/search?q=Nike%20327"
echo ""
cat << 'EOF'
{
  "query": "Nike 327",
  "results": [
    {
      "store": "Nike",
      "product_title": "Nike Air Max 90",
      "product_url": "https://www.nike.com/w/air-max-90-abc123",
      "price_clp": 129990,
      "sizes_available": ["6", "7", "8", "9", "10"],
      "image_url": "https://cdn.nike.com/image.jpg",
      "last_checked_at": "2026-01-14T10:30:00Z",
      "validation": {
        "ok": true,
        "reason": "Valid product URL",
        "finalUrl": "https://www.nike.com/w/air-max-90-abc123",
        "statusCode": 200
      }
    },
    {
      "store": "Falabella",
      "product_title": "Nike Air Max 90",
      "product_url": "https://www.falabella.com/search?q=nike",
      "price_clp": 139990,
      "sizes_available": [],
      "image_url": null,
      "last_checked_at": "2026-01-14T10:25:00Z",
      "validation": {
        "ok": false,
        "reason": "URL points to generic/category page",
        "finalUrl": "https://www.falabella.com/search?q=nike"
      }
    }
  ],
  "empty_state": {
    "show": false,
    "message": ""
  },
  "validationSummary": {
    "total": 2,
    "valid": 1,
    "invalid": 1
  }
}
EOF
echo ""

# Ejemplo 5: Casos de rechazo común
echo "📝 Ejemplo 5: Motivos Comunes de Rechazo"
echo "---"
echo "Estos URLs serán rechazados:"
echo ""

RECHAZOS=(
  "URL is empty"
  "URL is a placeholder/example domain"
  "URL uses prohibited protocol (javascript:, data:)"
  "Domain 'random-store.com' not in whitelist"
  "Redirect to non-whitelisted domain"
  "HTTP 404 response"
  "URL points to generic/category page"
  "HTTP request failed: ECONNREFUSED"
)

for rechazo in "${RECHAZOS[@]}"; do
  echo "  ✗ $rechazo"
done
echo ""

# Ejemplo 6: Casos de aprobación
echo "📝 Ejemplo 6: URLs que SÍ pasan validación"
echo "---"
echo "Estos URLs serán aceptados:"
echo ""

APROBADOS=(
  "https://www.nike.com/w/air-max-90-shoes-abc123 (producto específico)"
  "https://www.adidas.com/es/zapatillas/ultraboost-21-abc123 (con canonical)"
  "https://www.puma.com/products/rs-x-sneaker-abc123 (og:url extraído)"
  "https://falabella.com/product/nike-air-force-1-xyz (retailer chileno)"
)

for aprobado in "${APROBADOS[@]}"; do
  echo "  ✓ $aprobado"
done
echo ""

# Ejemplo 7: Frontend - Cómo se ve
echo "📝 Ejemplo 7: Cómo se ve en el Frontend"
echo "---"
cat << 'EOF'
┌─────────────────────────────────────────────────────────┐
│ Nike                          ✓ Verificado              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [Imagen del producto]        Air Max 90               │
│                              CLP 129,990                │
│                                                         │
│                              Tallas disponibles:        │
│                              6  7  8  9  10 +2 más      │
│                                                         │
│ 🕐 14 ene 2026               [  Ver oferta  ]          │
│                                                         │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ Falabella                     ✗ No verificado           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [Sin imagen]                 Air Max 90               │
│                              CLP 139,990                │
│                                                         │
│                              [Enlace no disponible]    │
│                              URL points to              │
│                              generic/category page      │
│                                                         │
│ 🕐 14 ene 2026                                         │
│                                                         │
└─────────────────────────────────────────────────────────┘
EOF
echo ""

# Ejemplo 8: Configuración personalizada
echo "📝 Ejemplo 8: Configurar validador con dominios propios"
echo "---"
cat << 'EOF'
import { getValidator } from './utils/urlValidator';

// Opción 1: Crear con whitelist personalizado
const validator = getValidator({
  whitelist: [
    'nike.com',
    'adidas.com',
    'mi-tienda-personal.cl',  // Agregar propia tienda
  ],
  timeout: 15000,             // Más tiempo para tiendas lentas
  maxRedirects: 7             // Más tolerante con redirects
});

// Opción 2: Actualizar whitelist en runtime
validator.updateWhitelist([
  ...existingWhitelist,
  'nuevo-retailer.com'
]);
EOF
echo ""

# Ejemplo 9: Integración en scrapers
echo "📝 Ejemplo 9: Usar en scrapers para extraer URLs reales"
echo "---"
cat << 'EOF'
import { searchProductOnStore, fetchProductDetails } from './productExtractor';
import { getValidator } from './utils/urlValidator';

async function scrapeNikeProduct() {
  // 1. Buscar producto en Nike
  const productUrl = await searchProductOnStore(
    'Nike',
    'Nike',
    'Air Max 90',
    'https://www.nike.com/search'
  );
  
  // 2. Extraer detalles (URL canónica, precio, tallas, imagen)
  const details = await fetchProductDetails(productUrl);
  
  // 3. Validar URL extraída
  const validator = getValidator();
  const validation = await validator.validate(details.product_url);
  
  // 4. Guardar en BD solo si es válida
  if (validation.ok) {
    await saveToDatabase({
      url: details.product_url,      // URL canónica
      price: details.price,
      sizes: details.sizes,
      image: details.image_url,
      validated: true
    });
  } else {
    console.warn(`Producto rechazado: ${validation.reason}`);
  }
}
EOF
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Más información en:"
echo "   - VALIDACION_URLS_MVP.md (documentación completa)"
echo "   - backend/src/utils/urlValidator.ts (código)"
echo "   - backend/src/utils/urlValidator.test.ts (tests)"
echo ""
