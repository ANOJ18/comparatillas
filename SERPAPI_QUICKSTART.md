# 🚀 Comparatillas - Búsqueda con SerpAPI

## ¿Qué Cambió?

✅ **Antes:** Scraping directo a tiendas → 403 Forbidden → "No encontramos resultados"
✅ **Ahora:** SerpAPI → Datos reales en 1-3 segundos → Imágenes + URLs verificadas

## Inicio Rápido (3 minutos)

### 1️⃣ Obtener API Key (GRATIS)

```bash
# Ir a https://serpapi.com/
# 1. Sign up (gratis, 100 búsquedas/mes)
# 2. Copiar API key desde https://serpapi.com/manage/api_key
# 3. Volver aquí
```

### 2️⃣ Configurar API Key

```bash
# En la raíz del proyecto, edita .env:
nano .env

# Reemplaza:
# SERPAPI_API_KEY=your_serpapi_api_key_here
# Con tu clave real:
# SERPAPI_API_KEY=abc123def456xyz789...
```

O por terminal:

```bash
# Copiar tu clave a .env
export SERPAPI_KEY="abc123def456xyz789..."
sed -i.bak "s/your_serpapi_api_key_here/$SERPAPI_KEY/" .env
```

### 3️⃣ Iniciar Servidores

```bash
# Terminal 1 - Backend
cd backend
npm install  # si es primera vez
npm run dev

# Terminal 2 - Frontend (mientras backend inicia)
cd frontend
npm install  # si es primera vez
npm run dev
```

### 4️⃣ Usar la App

Abre http://localhost:3000 y busca:
- "Adidas Samba"
- "Nike Air Force 1"
- "Puma RS-X"

¡Verás imágenes REALES de tiendas chilenas! 🎉

## ¿Qué ves?

Para "Adidas Samba":

```
Resultado 1: Falabella - Adidas Samba OG Blanco Negro
[IMAGEN REAL] $59.990
↓ VER EN TIENDA

Resultado 2: Ripley - Adidas Samba Mujer Blanco
[IMAGEN REAL] $54.990
↓ VER EN TIENDA

Resultado 3: Paris - Adidas Samba Azul Marino
[IMAGEN REAL] $62.990
↓ VER EN TIENDA
```

## Archivos Clave

### Código Nuevo

- `backend/src/utils/serpapiSearch.ts` - Servicio SerpAPI (205 líneas)
- `backend/src/utils/serpapiExamples.ts` - Ejemplos de respuesta (160 líneas)

### Archivos Actualizados

- `backend/src/routes/search.ts` - Nueva función `searchMVP()` usando SerpAPI
- `.env.example` - Actualizado con nueva configuración
- `.env` - Nuevo (creado con este despliegue)

### Documentación

- `SERPAPI_IMPLEMENTATION.md` - Guía completa con logs y troubleshooting
- `SERPAPI_EXAMPLE_ADIDAS_SAMBA.md` - Ejemplo completo de búsqueda

## Cómo Funciona

1. Usuario busca "Adidas Samba"
2. Backend normaliza: "adidas samba"
3. Backend valida contra catálogo (trend catalog)
4. Backend llama a SerpAPI con:
   - query: "adidas samba"
   - engine: "google_shopping" (o "google" como fallback)
   - location: Chile
5. SerpAPI retorna productos de Google Shopping
6. Backend valida: cada producto DEBE tener image_url + product_url
7. Backend descarta items incompletos
8. Backend retorna solo resultados REALES
9. Frontend renderiza con imágenes

## Logs (qué verás en terminal backend)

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
  serpapi_shopping_found: 5, 
  serpapi_shopping_valid: 5, 
  total_valid: 5 
}
[SerpAPI Search] Complete: 5 results returned
```

## Verificar que Funciona

### Desde Browser

1. Ir a http://localhost:3000
2. Buscar "Adidas Samba"
3. Esperar 1-3 segundos
4. Ver 5 resultados con imágenes

### Desde Terminal

```bash
# Verificar backend
curl -s http://localhost:8000/api/search?q=adidas%20samba | jq '.results | length'
# Debería mostrar: 5

# Verificar que hay imágenes
curl -s http://localhost:8000/api/search?q=adidas%20samba | jq '.results[0].image_url'
# Debería mostrar URL válida

# Verificar logs
curl -s http://localhost:8000/api/search?q=adidas%20samba | jq '.search_log'
# Debería mostrar: serpapi_shopping: { found: 5, valid: 5, rejected: 0 }
```

## Troubleshooting

### "No encontramos resultados"

**Opción 1: API Key no configurada**
```bash
# Verificar que .env existe y tiene la clave
cat .env | grep SERPAPI
# Debería mostrar: SERPAPI_API_KEY=abc123...
```

**Opción 2: Cuota agotada**
- Ir a https://serpapi.com/dashboard
- Verificar cuota restante
- Plan gratis: 100 búsquedas/mes
- Comprar más: $10/mes = 500 búsquedas

**Opción 3: Backend no leyó .env**
- Reiniciar: `cd backend && npm run dev`
- Verificar que .env está en la raíz (no en backend/)

### "Imágenes no se ven"

- Revisar console del navegador (F12)
- Las imágenes vienen de Google, URLs válidas
- Si CORS error: revisar servidor backend

### Logs muestran "rejected: X"

- Significa que SerpAPI devolvió items sin imagen o sin URL
- Sistema descarta correctamente (es el comportamiento esperado)
- Busca otro producto o intenta mañana

## Próximos Pasos (Opcional)

### Caché Local
Agregar caché en frontend para 5 minutos

### Filtros
- Por precio (min/max)
- Por tienda
- Por disponibilidad

### Notificaciones
- Precio bajó
- Producto disponible

## Duda General

¿Por qué SerpAPI es mejor que scraping directo?

| Aspecto | Scraping | SerpAPI |
|---------|----------|---------|
| Velocidad | 30-60s | 1-3s |
| Errores 403 | ❌ Común | ✅ Nunca |
| Mantenimiento | ❌ Alto | ✅ Bajo |
| Imágenes Reales | ❌ A veces | ✅ Siempre |
| Precio | ❌ Caro | ✅ $10/mes |
| Setup | ❌ Complejo | ✅ 1 API key |

## Soporte

- SerpAPI Docs: https://serpapi.com/docs
- SerpAPI Dashboard: https://serpapi.com/dashboard
- Nuestro repo: Este proyecto

---

**Status:** ✅ Listo para usar con SerpAPI

**Última actualización:** 15 de enero de 2026

**Cambios en esta versión:**
- ✅ Eliminado scraping directo
- ✅ Integrado SerpAPI como único provider
- ✅ Agreg ados ejemplos de respuesta
- ✅ Actualizada documentación completa
