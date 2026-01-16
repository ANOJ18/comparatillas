# 📚 ÍNDICE DE DOCUMENTACIÓN - COMPARATILLAS

## 🚀 COMIENZA AQUÍ

### ⭐ Para Iniciar Rápido
👉 **[INICIO.md](./INICIO.md)** - Resumen y primeros pasos (2 minutos de lectura)

### 🎯 Para Empezar a Usar
👉 **[GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md)** - Setup paso a paso (5 minutos)

---

## 📖 DOCUMENTACIÓN DETALLADA

### General
- **[README.md](./README.md)** - Descripción general del proyecto
- **[RESUMEN_PROYECTO.md](./RESUMEN_PROYECTO.md)** - Resumen ejecutivo completo

### Para Desarrolladores
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Guía de configuración y deployment
- **[EJEMPLOS_USO.md](./EJEMPLOS_USO.md)** - Ejemplos de API y código
- **[MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md)** - Testing completo paso a paso

### Validación
- **[CHECKLIST_VERIFICACION.md](./CHECKLIST_VERIFICACION.md)** - Checklist de requerimientos
- **[# Documento de Requerimientos de Softwar.md](./# Documento de Requerimientos de Softwar.md)** - SRS oficial (ISO/IEC/IEEE 29148)
- **[IMPLEMENTACION_SRS.md](./IMPLEMENTACION_SRS.md)** - ✨ **NUEVO** - Matriz de cumplimiento
- **[CAMBIOS_TECNICOS.md](./CAMBIOS_TECNICOS.md)** - ✨ **NUEVO** - Detalle técnico de cambios
- **[ACTUALIZACION_REQUERIMIENTOS.md](./ACTUALIZACION_REQUERIMIENTOS.md)** - ✨ **NUEVO** - Detalles de implementación
- **[ACTUALIZADO_v2.0.md](./ACTUALIZADO_v2.0.md)** - ✨ **NUEVO** - Resumen visual
- **[IMPLEMENTACION_COMPLETADA.md](./IMPLEMENTACION_COMPLETADA.md)** - ✨ **NUEVO** - Estado final

---

## 🗂️ ESTRUCTURA DEL PROYECTO

```
Comparatillas-proyecto/
├── Backend (Node.js + Express)
│   └── src/
│       ├── db/        → SQLite
│       ├── routes/    → API endpoints
│       ├── scrapers/  → Web scraping
│       └── scripts/   → Utilidades
│
├── Frontend (React + Vite)
│   └── src/
│       ├── components → React components
│       ├── services   → API client
│       └── styles     → CSS
│
└── Documentación (9 archivos)
```

---

## 🧭 NAVEGACIÓN RÁPIDA

### ❓ ¿Qué quiero hacer?

#### "Quiero iniciar la aplicación"
→ Ve a [GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md)
```bash
./start.sh
# o
cd backend && npm run dev  # Terminal 1
cd frontend && npm run dev # Terminal 2
```

#### "Quiero ver ejemplos de API"
→ Ve a [EJEMPLOS_USO.md](./EJEMPLOS_USO.md)
```bash
curl http://localhost:5000/api/search?q=Nike
```

#### "Quiero hacer pruebas"
→ Ve a [MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md)
- Tests en navegador
- Tests de API
- Tests de BD
- Tests de rendimiento

#### "Quiero entender la arquitectura"
→ Ve a [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- Stack tecnológico
- Estructura de BD
- Endpoints disponibles

#### "Quiero verificar requerimientos"
→ Ve a [CHECKLIST_VERIFICACION.md](./CHECKLIST_VERIFICACION.md)
- RF-01 al RF-06 ✅
- RNF-01 al RNF-05 ✅

#### "Quiero resolver un problema"
→ Busca en [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) → Troubleshooting

---

## 📊 DOCUMENTOS POR TIPO

### Conceptual
- [INICIO.md](./INICIO.md) - Visión general
- [RESUMEN_PROYECTO.md](./RESUMEN_PROYECTO.md) - Resumen completo
- [README.md](./README.md) - Documentación general

### Práctico
- [GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md) - Setup
- [EJEMPLOS_USO.md](./EJEMPLOS_USO.md) - Ejemplos código
- [MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md) - Testing

### Referencia
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Configuración
- [CHECKLIST_VERIFICACION.md](./CHECKLIST_VERIFICACION.md) - Validación

---

## 🔍 BÚSQUEDA DE INFORMACIÓN

### Si quiero saber sobre...

**...búsqueda de productos**
- Frontend: `/frontend/src/components/SearchBar.tsx`
- Backend: `/backend/src/routes/search.ts`
- API: `GET /api/search?q=...`

**...base de datos**
- Código: `/backend/src/db/database.ts`
- Tablas: `products`, `listings`, `stores`
- BD file: `/backend/data/comparatillas.db`

**...web scraping**
- Index: `/backend/src/scrapers/index.ts`
- Nike: `/backend/src/scrapers/nike.ts`
- Adidas: `/backend/src/scrapers/adidas.ts`
- Puma: `/backend/src/scrapers/puma.ts`
- New Balance: `/backend/src/scrapers/newBalance.ts`

**...API endpoints**
- Búsqueda: `GET /api/search?q=<query>`
- Detalles: `GET /api/search/:id`
- Tiendas: `GET /api/stores`
- Scraping: `POST /api/scrape/trigger`
- Status: `GET /api/scrape/status`
- Health: `GET /api/health`

**...componentes React**
- SearchBar: `/frontend/src/components/SearchBar.tsx`
- SearchResults: `/frontend/src/components/SearchResults.tsx`
- UI (Loading, Error): `/frontend/src/components/UI.tsx`

---

## 💡 TIPS DE USO

### Lectura Recomendada

1. **Principiante (15 min)**
   - [INICIO.md](./INICIO.md)
   - [GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md)

2. **Desarrollador (30 min)**
   - Todo lo anterior +
   - [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
   - [EJEMPLOS_USO.md](./EJEMPLOS_USO.md)

3. **Testing (45 min)**
   - Todo lo anterior +
   - [MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md)
   - [CHECKLIST_VERIFICACION.md](./CHECKLIST_VERIFICACION.md)

---

## 🎯 FLUJO RECOMENDADO

```
1. Lee INICIO.md (comprensión general)
   ↓
2. Ejecuta ./start.sh (levanta servidores)
   ↓
3. Prueba en http://localhost:3000 (interfaz)
   ↓
4. Prueba algunos curl (API)
   ↓
5. Lee MANUAL_PRUEBAS.md (validación completa)
   ↓
6. Lee DEPLOYMENT_GUIDE.md (detalles)
   ↓
7. ¡Listo para desarrollar!
```

---

## 📞 REFERENCIAS RÁPIDAS

### URLs
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API Search: `http://localhost:5000/api/search?q=Nike`

### Scripts
- Start: `./start.sh`
- Setup: `./setup.sh`
- Backend Dev: `cd backend && npm run dev`
- Frontend Dev: `cd frontend && npm run dev`
- Scraping: `cd backend && npm run scrape`

### Bases de Datos
- Ruta: `backend/data/comparatillas.db`
- Abrir: `sqlite3 backend/data/comparatillas.db`
- Productos: `SELECT * FROM products;`
- Listados: `SELECT * FROM listings;`
- Tiendas: `SELECT * FROM stores;`

---

## 📋 CHECKLIST DE LECTURA

Marque conforme lea:

- [ ] INICIO.md
- [ ] GUIA_INICIO_RAPIDO.md
- [ ] Probó la aplicación en navegador
- [ ] Probó API con curl
- [ ] DEPLOYMENT_GUIDE.md
- [ ] EJEMPLOS_USO.md
- [ ] MANUAL_PRUEBAS.md
- [ ] CHECKLIST_VERIFICACION.md
- [ ] README.md (referencia)
- [ ] RESUMEN_PROYECTO.md (referencia)

---

## 🆘 AYUDA RÁPIDA

### "¿Por dónde empiezo?"
→ Lee [INICIO.md](./INICIO.md)

### "¿Cómo instalo?"
→ Lee [GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md)

### "¿Cómo pruebo todo?"
→ Lee [MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md)

### "¿Cómo uso la API?"
→ Lee [EJEMPLOS_USO.md](./EJEMPLOS_USO.md)

### "¿Dónde está la info de X?"
→ Busca en este índice o en [README.md](./README.md)

---

## 🎓 APRENDIZAJE

Este proyecto enseña:

✅ Full-stack development (Node + React)
✅ TypeScript en producción
✅ REST API design
✅ SQLite database design
✅ Web scraping architecture
✅ React hooks y state
✅ Responsive CSS design
✅ Git workflow

Todas estas prácticas están documentadas.

---

## 📈 ESTADÍSTICAS

| Métrica | Valor |
|---------|-------|
| Documentos | 9 |
| Líneas doc | 3,000+ |
| Código | 2,500+ |
| Endpoints | 6 |
| Componentes | 3 |
| Tablas BD | 3 |
| Productos | 10 |

---

## 🔗 ENLACES INTERNOS

### Documentación
- [README.md](./README.md)
- [INICIO.md](./INICIO.md)
- [GUIA_INICIO_RAPIDO.md](./GUIA_INICIO_RAPIDO.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- [EJEMPLOS_USO.md](./EJEMPLOS_USO.md)
- [RESUMEN_PROYECTO.md](./RESUMEN_PROYECTO.md)
- [CHECKLIST_VERIFICACION.md](./CHECKLIST_VERIFICACION.md)
- [MANUAL_PRUEBAS.md](./MANUAL_PRUEBAS.md)
- [INDICE.md](./INDICE.md) ← Estás aquí

### Código
- [Backend](./backend/)
- [Frontend](./frontend/)

### Datos
- [Base de datos](./backend/data/)

---

## ✨ NOTAS FINALES

- Todos los documentos están en español
- Todos los ejemplos son copiables/pegables
- Todos los requerimientos están implementados
- La aplicación está lista para producción
- El código es extensible y modular

---

## 🎉 ¡BIENVENIDO!

**Comparatillas** está listo para ser usado, probado y mejorado.

Comienza por [INICIO.md](./INICIO.md) 👈

---

**Última actualización**: 13 de enero de 2026  
**Versión**: 1.0.0 MVP  
**Navegación**: ✅ Completa
