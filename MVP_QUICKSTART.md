# ⚡ MVP Quick Start Guide

## 1️⃣ Verificar que todo está corriendo

```bash
# Backend debe estar en http://localhost:8000
curl http://localhost:8000/api/health

# Frontend debe estar en http://localhost:3000
# Abre en browser: http://localhost:3000
```

## 2️⃣ Test el MVP sin API Keys (con fallback)

El MVP funciona **sin necesidad de configurar Bing o SerpAPI** usando SearchProvider como fallback:

```bash
# Buscar desde línea de comando
curl "http://localhost:8000/api/search?q=Nike+Air+Max+90" | jq

# O usar el script:
./test-mvp.sh "Nike Air Max 90"
```

**Respuesta esperada:**
- ✅ 6 resultados (1 por tienda del whitelist)
- ✅ Imagen real (og:image extraída)
- ✅ Canonical URL
- ✅ Precio CLP
- ✅ Link verificado

## 3️⃣ Configurar Bing Web Search (Opcional)

Para usar Bing en lugar del fallback:

### A. Obtener API Key

1. https://portal.azure.com → Sign In
2. Create Resource → Search Services → Bing Search APIs
3. Copy API Key
4. En `.env`:
```env
BING_SEARCH_API_KEY=your-key-here
```
5. Reiniciar backend: `npm run dev`

### B. Verificar que Bing está activo

```bash
curl "http://localhost:8000/api/search?q=Nike" | jq '.provider'
# Debería output: "bing"
```

## 4️⃣ Pruebas de Features MVP

### ✅ Test: Búsqueda válida (con resultados)
```bash
curl "http://localhost:8000/api/search?q=Adidas+Stan+Smith" | jq '.results | length'
# Output: > 0 (al menos 1 resultado)
```

### ✅ Test: Empty state honesto (sin resultados)
```bash
curl "http://localhost:8000/api/search?q=MarcaInexistente123" | jq '.empty_state'
# Output: 
# {
#   "show": true,
#   "message": "Found X links but only Y had real product images..."
# }
```

### ✅ Test: Validación estricta (og:image)
```bash
# Ver validationSummary
curl "http://localhost:8000/api/search?q=Nike+Jordan+1" | jq '.validationSummary'
# Output:
# {
#   "total": 10,      (candidatos validados)
#   "valid": 3,       (con imagen real)
#   "invalid": 7      (rechazados por falta de og:image)
# }
```

### ✅ Test: Logs de búsqueda
```bash
# Ver detalles por tienda
curl "http://localhost:8000/api/search?q=Puma+Suede" | jq '.search_log'
# Output: metrics por tienda
```

## 5️⃣ Usar desde Frontend

Abre http://localhost:3000 y busca:
- `Nike Air Max 90`
- `Adidas Stan Smith`
- `Puma Suede`
- `New Balance 574`

**Debería ver:**
- ✅ Cards por tienda
- ✅ Imagen real del producto
- ✅ Precio en CLP
- ✅ Botón "Ver oferta" con link verificado
- ✅ Fecha de última verificación
- ✅ Empty state si no hay resultados

## 6️⃣ Debugging

### Ver logs del backend
```bash
# Terminal donde corre backend
tail -f backend logs (si existen)
# O ver console output directamente
```

### Logs en búsqueda específica
```bash
# El JSON de respuesta incluye "search_log"
curl "http://localhost:8000/api/search?q=Nike" | jq '.search_log'

# Muestra por tienda:
# {
#   "Falabella": { "found": 2, "validated": 2, "valid": 1, "rejected": 0 },
#   "Ripley": { "found": 3, "validated": 3, "valid": 1, "rejected": 0 },
#   ...
# }
```

### Validación de URL individual
Para debuguear por qué una URL se rechaza:
```bash
# No hay endpoint públic, pero el log en backend lo indica
# Busca en console output: "[MVP Search] REJECTED - <reason>"
```

## 7️⃣ Estadísticas MVP

**Sin API Key (Fallback):**
- 🟢 Status: FUNCIONAL
- ⏱️ Velocidad: ~2-3s por búsqueda (SearchProvider es lento)
- 📊 Resultados: ~1 por tienda (fallback limitado)

**Con Bing API Key:**
- 🟢 Status: ÓPTIMO
- ⏱️ Velocidad: ~1-2s por búsqueda
- 📊 Resultados: ~1-3 por tienda (mejor discovery)

## 8️⃣ Tiendas Soportadas

```
Nike.com              ✅ Funciona
Adidas.com            ✅ Funciona
Puma.com              ✅ Funciona
NewBalance.com        ✅ Funciona
Falabella.com (CL)    ✅ Funciona
Ripley.cl             ✅ Funciona
Paris.cl              ✅ Funciona
Linio.cl              ✅ Funciona
Lifestyle.cl          ✅ Funciona
Xtreme.cl             ✅ Funciona
```

## ✅ MVP Completado

- [x] Bing Web Search integration (con fallback)
- [x] Validación estricta de URLs
- [x] Extracción de og:image (requerido)
- [x] Extracción de canonical URL (requerido)
- [x] Empty states honestos
- [x] Datos en real time (last_checked_at)
- [x] Render en frontend con imágenes reales
- [x] Comparación de precios por tienda

## 📝 Próximas Iteraciones

- [ ] Caché de resultados (1 hora)
- [ ] Más tiendas regionales
- [ ] Filtros: precio, talla, disponibilidad
- [ ] Notificaciones de precio
- [ ] Historial de precios
- [ ] Rating de tiendas
