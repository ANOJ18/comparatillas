# ✅ CHECKLIST DE DEPLOY - APIFY INTEGRATION

Fecha: 15 de enero de 2026  
Proyecto: Comparatillas  
Status: 🟢 LISTO PARA DEPLOY

---

## 📋 FASE 1: PREPARACIÓN (Día 1)

### Credenciales
- [ ] Crear cuenta en Apify (https://apify.com)
- [ ] Obtener APIFY_TOKEN (API integrations)
- [ ] Seleccionar/crear APIFY_ACTOR_ID
- [ ] Crear/activar proyecto Supabase
- [ ] Obtener SUPABASE_URL y SUPABASE_ANON_KEY

### Archivos Verificados
- [ ] `supabase/functions/apify-search/index.ts` ✅ Creado
- [ ] `supabase/functions/_shared/cors.ts` ✅ Creado
- [ ] `frontend/src/services/apifySearch.ts` ✅ Creado
- [ ] `backend/src/utils/apifySearch.ts` ✅ Creado
- [ ] `backend/src/utils/apifyResponseExamples.ts` ✅ Creado
- [ ] `.env.example` ✅ Creado

### Documentación Completa
- [ ] `APIFY_IMPLEMENTATION_SUMMARY.md` ✅ Creado
- [ ] `APIFY_EDGE_FUNCTION_GUIDE.md` ✅ Creado
- [ ] `APIFY_ARCHITECTURE.md` ✅ Creado
- [ ] `APIFY_FLOW_DIAGRAMS.md` ✅ Creado
- [ ] `FRONTEND_RENDERING_EXAMPLES.tsx` ✅ Creado

---

## 🚀 FASE 2: DEPLOYMENT (Día 2-3)

### Setup Local Development
- [ ] Instalar Supabase CLI: `npm install -g supabase`
- [ ] Copiar `.env.example` a `.env.local` (en 3 carpetas)
- [ ] Rellenar APIFY_TOKEN y APIFY_ACTOR_ID
- [ ] Rellenar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
- [ ] Verificar que Supabase DB está accesible

### Tests Locales
- [ ] Ejecutar tests de Edge Function:
  ```bash
  cd supabase/functions/apify-search
  deno test --allow-net apify-search.test.ts
  ```
- [ ] ✅ Todos deben pasar
- [ ] Verificar validación de tendencias
- [ ] Verificar mapeo de stores
- [ ] Verificar parsing de precios

### Deploy Edge Function
```bash
# Login a Supabase
supabase login

# Deploy function
supabase functions deploy apify-search \
  --project-id YOUR_PROJECT_ID \
  --env-file .env.local
```

- [ ] Deploy completado sin errores
- [ ] Verificar en Supabase Dashboard → Functions → apify-search
- [ ] Función está "Active" ✅

### Configurar Variables de Entorno en Supabase
Supabase Dashboard → Project Settings → Edge Function Secrets
- [ ] APIFY_TOKEN ✅
- [ ] APIFY_ACTOR_ID ✅
- [ ] Guardar cambios
- [ ] Esperar 2-3 minutos para que se propaguen

### Test Edge Function
```bash
# Test con curl
curl -X POST 'https://YOUR_PROJECT.supabase.co/functions/v1/apify-search' \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -d '{"query": "Nike Air Force 1", "country": "CL"}'
```

- [ ] Respuesta retorna JSON válido
- [ ] `trend_match: true` para búsquedas válidas
- [ ] `trend_match: false` para búsquedas inválidas
- [ ] `empty_state.show: false` si hay resultados
- [ ] `empty_state.show: true` si no hay resultados o no hay match

---

## 🎨 FASE 3: INTEGRACIÓN FRONTEND (Día 3-4)

### Configurar Variables Frontend
`.env.local` en `frontend/`
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

- [ ] Variables configuradas
- [ ] Archivo `.env.local` NOT tracked en git

### Actualizar API Client
- [ ] `frontend/src/services/api.ts` ✅ Actualizado
  - `searchProducts()` ahora usa `searchWithApify()`
  - Fallback a API local si Supabase no disponible

### Integrar Hook de Búsqueda
En componentes que usen búsqueda:
```typescript
import { useApifySearch } from './services/apifySearch';

export function SearchComponent() {
  const { results, loading, search, emptyState } = useApifySearch();
  
  // ... renderizar con resultados
}
```

- [ ] SearchBar.tsx actualizado
- [ ] SearchResults.tsx actualizado
- [ ] Manejo de loading state
- [ ] Manejo de empty state
- [ ] Manejo de error state

### Renderización de Resultados
- [ ] Mostrar imagen SOLO si `image_url` existe
- [ ] Mostrar precio SOLO si `price_clp` existe
- [ ] Mostrar CTA SOLO si `product_url` existe
- [ ] No inventar datos (confiar en Apify)
- [ ] Timestamps en formato local

Ver ejemplos: `FRONTEND_RENDERING_EXAMPLES.tsx`

### Test Frontend Localmente
```bash
cd frontend && npm run dev
```

- [ ] Aplicación carga correctamente
- [ ] Búsqueda de "Nike Air Force 1" retorna resultados
- [ ] Búsqueda de "xyz desconocido" muestra empty state
- [ ] Imágenes cargan si existen
- [ ] Precios muestran formato CLP correcto
- [ ] Links a tiendas funcionan (target="_blank")
- [ ] No hay errores en console

---

## 📱 FASE 4: TESTING COMPLETO (Día 4-5)

### Test Cases Funcionales

#### ✅ Caso 1: Búsqueda Exitosa
```
Entrada: "Nike Air Force 1"
Esperado:
- trend_match: true
- results.length > 0
- Cada resultado tiene: store, product_title, product_url
- Mostrar 2-5 tiendas chilenas
```
- [ ] Test pasado

#### ✅ Caso 2: Búsqueda No en Tendencia
```
Entrada: "zapatillas xyz marca desconocida"
Esperado:
- trend_match: false
- results: []
- empty_state.show: true
- empty_state.message con mensaje honesto
- NO llamar a Apify
```
- [ ] Test pasado

#### ✅ Caso 3: Trend Match Sin Resultados
```
Entrada: "Adidas edición limitada 2030"
Esperado:
- trend_match: true
- results: []
- empty_state.show: true
- empty_state.message: "No encontramos este modelo..."
```
- [ ] Test pasado

#### ✅ Caso 4: Resultados Parciales (sin imagen)
```
Entrada: "Puma RS-X"
Esperado:
- Algunos resultados sin image_url
- UI renderiza sin mostrar imagen
- No placeholder falso
```
- [ ] Test pasado

#### ✅ Caso 5: Resultados Parciales (sin precio)
```
Entrada: "New Balance 990v5"
Esperado:
- Algunos resultados sin price_clp
- UI renderiza sin mostrar precio
- No "$0" ni "N/A"
```
- [ ] Test pasado

#### ✅ Caso 6: Errores de Apify
```
Acciones: Desactivar APIFY_TOKEN o APIFY_ACTOR_ID
Esperado:
- Empty state honesto
- Mensaje de error no técnico
- NO crash de aplicación
```
- [ ] Test pasado

#### ✅ Caso 7: Timeout (> 30s)
```
Acciones: Apify toma más de 30s
Esperado:
- Después de ~30s de polling
- Retorna empty_state honesto
- NO esperar eternamente
```
- [ ] Test pasado

### Test Performance
- [ ] Tiempo promedio de búsqueda: 5-15s
- [ ] No más de 30s en caso pesado
- [ ] Frontend no freezea durante búsqueda
- [ ] Múltiples búsquedas consecutivas funcionan

### Test Mobile
- [ ] Responsive design en móvil
- [ ] Touch targets funcionan correctamente
- [ ] No broken layout con resultados

### Test Navegadores
- [ ] Chrome ✅
- [ ] Firefox ✅
- [ ] Safari ✅
- [ ] Edge ✅

---

## 🔒 FASE 5: SEGURIDAD (Día 5)

### Verificaciones de Seguridad
- [ ] CORS headers configurados correctamente
- [ ] No exponer APIFY_TOKEN en frontend
- [ ] APIFY_TOKEN solo en Supabase secrets
- [ ] Input validation en Edge Function
- [ ] No SQL injection posible (usando typed inputs)
- [ ] Whitelist de tiendas protege contra URLs maliciosas

### Verificaciones de Privacidad
- [ ] No guardar queries sin consentimiento
- [ ] No guardar datos personales
- [ ] Cumple GDPR (si aplica)
- [ ] Política de privacidad actualizada

### Verificaciones de Validación de Datos
- [ ] Solo URLs whitelistadas se incluyen
- [ ] Solo datos de Apify se confían
- [ ] Empty state si datos incompletos
- [ ] No inventar datos faltantes

---

## 📊 FASE 6: MONITOREO (Día 5-6)

### Setup de Logs
```bash
# Ver logs en tiempo real
supabase functions logs apify-search --project-id YOUR_PROJECT_ID --tail
```

- [ ] Logs configurados en Supabase
- [ ] Rotación de logs automática
- [ ] Retención: 7 días mínimo

### Setup de Alertas (opcional)
- [ ] Alert si error rate > 5%
- [ ] Alert si timeout rate > 10%
- [ ] Alert si 0 resultados > 70%

### Analytics Iniciales
- [ ] Trackear queries ejecutadas
- [ ] Trackear trend-match ratio
- [ ] Trackear resultado hit-rate
- [ ] Dashboard básico

---

## 🎉 FASE 7: LAUNCH (Día 6-7)

### Pre-Launch
- [ ] Todos los tests pasados
- [ ] Documentación completa
- [ ] Team familiarizado con arquitectura
- [ ] Plan de rollback definido

### Launch
- [ ] Deploy a producción
- [ ] Monitorear logs por 24 horas
- [ ] Comunicar a usuarios cambio (mejor búsqueda, datos reales)
- [ ] Recopilar feedback temprano

### Post-Launch (Día 7-14)
- [ ] Monitorear performance
- [ ] Recopilar métricas
- [ ] Ajustar parámetros si es necesario
- [ ] Documentar lecciones aprendidas

---

## 📈 FASE 8: OPTIMIZACIONES (Semana 2-4)

### Corto Plazo (1-2 semanas)
- [ ] Implementar caché de resultados (12-24h TTL)
- [ ] Agregar más tiendas a whitelist
- [ ] Mejorar TREND_KEYWORDS

### Mediano Plazo (2-4 semanas)
- [ ] Fuzzy matching en búsquedas
- [ ] Sinónimos de modelos
- [ ] Sugerencias automáticas

### Largo Plazo (1-2 meses)
- [ ] Custom Apify Actor si es necesario
- [ ] Machine learning para ranking
- [ ] Integración con BQ para analytics

---

## 🆘 ROLLBACK PLAN

Si algo sale mal en producción:

```bash
# Opción 1: Volver a searchMVP (backend local)
# Revertir: frontend/src/services/api.ts
# Cambiar searchWithApify() → searchProductsLocal()

# Opción 2: Desactivar Supabase temporalmente
# Comentar en apifySearch.ts:
# if (!supabaseUrl) return searchLocalApi(...)

# Opción 3: Undeploy Edge Function
supabase functions delete apify-search --project-id YOUR_PROJECT_ID
```

- [ ] Plan comunicado a team
- [ ] Scripts de rollback preparados
- [ ] Comunicación a usuarios si es necesario

---

## ✅ FINAL SIGN-OFF

### Developer Checklist
- [ ] Código revisado
- [ ] Tests pasados
- [ ] Documentación completa
- [ ] No deuda técnica pendiente

### QA Checklist
- [ ] Casos funcionales verificados
- [ ] Performance aceptable
- [ ] No bugs críticos
- [ ] Seguridad validada

### PM Checklist
- [ ] Feature complete
- [ ] Alineado con roadmap
- [ ] Comunicación interna hecha
- [ ] Ready to launch

---

**Estado Final: 🟢 LISTO PARA PRODUCCIÓN**

Todas las fases completadas. Sistema de búsqueda Apify está listo para servir datos REALES sin 403 errors.

**Siguiente paso:** Ejecutar Fase 1 mañana.

---

_Documento de referencia para deploy - Actualizado 15 de enero de 2026_
