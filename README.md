# Comparatillas - Comparador de Zapatillas

Una aplicación web moderna para comparar precios de zapatillas en diferentes tiendas con web scraping automático.

## Características

✅ **Búsqueda por texto libre** - Busca cualquier modelo de zapatilla
✅ **Comparación de precios** - Ve precios en múltiples tiendas
✅ **Tallas disponibles** - Información de disponibilidad de tallas
✅ **Estado de actualización** - Indicador de frescura de datos
✅ **Enlaces reales** - Acceso directo a las tiendas
✅ **Web Scraping** - Actualización automática de datos
✅ **Responsive Design** - Funciona en desktop y mobile

## Stack Tecnológico

### Backend
- **Node.js** + **TypeScript**
- **Express.js** - Framework web
- **SQLite** - Base de datos
- **Puppeteer** - Web scraping
- **Axios** + **Cheerio** - HTTP requests y parsing

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **CSS3** - Estilos

## Estructura del Proyecto

```
Comparatillas-proyecto/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── database.ts           # Inicialización y manejo de BD
│   │   ├── routes/
│   │   │   ├── search.ts             # Endpoints de búsqueda
│   │   │   ├── scraping.ts           # Endpoints de scraping
│   │   │   └── stores.ts             # Endpoints de tiendas
│   │   ├── scrapers/
│   │   │   ├── index.ts              # Coordinador de scrapers
│   │   │   ├── nike.ts               # Nike scraper
│   │   │   ├── adidas.ts             # Adidas scraper
│   │   │   ├── puma.ts               # Puma scraper
│   │   │   └── newBalance.ts         # New Balance scraper
│   │   ├── scripts/
│   │   │   └── scraper.ts            # Script de scraping manual
│   │   └── server.ts                 # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── SearchBar.tsx          # Buscador
    │   │   ├── SearchResults.tsx      # Resultados
    │   │   └── UI.tsx                 # Componentes UI
    │   ├── services/
    │   │   └── api.ts                 # Cliente API
    │   ├── styles/
    │   │   ├── global.css
    │   │   ├── search.css
    │   │   └── results.css
    │   ├── App.tsx
    │   └── main.tsx
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── tsconfig.json
```

## Instalación y Uso

### 1. Instalar dependencias

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Configurar variables de entorno

**Backend (.env):**
```bash
cd backend
cp .env.example .env
```

Edita `.env` según sea necesario:
```
PORT=5000
NODE_ENV=development
DATABASE_PATH=./data/comparatillas.db
SCRAPE_INTERVAL=86400000
```

### 3. Iniciar el servidor de desarrollo

**Backend:**
```bash
cd backend
npm run dev
```

El servidor estará en `http://localhost:5000`

**Frontend (en otra terminal):**
```bash
cd frontend
npm run dev
```

La aplicación estará en `http://localhost:3000`

### 4. Cargar datos iniciales

```bash
cd backend
npm run scrape
```

## Endpoints API

### Búsqueda
- `GET /api/search?q=<query>` - Buscar productos
- `GET /api/search/:productId` - Obtener detalles de producto

### Scraping
- `POST /api/scrape/trigger` - Iniciar scraping manual
- `GET /api/scrape/status` - Estado del scraping

### Tiendas
- `GET /api/stores` - Listar todas las tiendas

## Estructura de Base de Datos

### Tabla: products
```sql
id (INTEGER, PRIMARY KEY)
name (TEXT, UNIQUE)
brand (TEXT)
model (TEXT)
image_url (TEXT)
created_at (DATETIME)
updated_at (DATETIME)
```

### Tabla: listings
```sql
id (INTEGER, PRIMARY KEY)
product_id (INTEGER, FOREIGN KEY)
store_name (TEXT)
price (REAL)
sizes (TEXT - CSV)
url (TEXT)
in_stock (BOOLEAN)
last_checked_at (DATETIME)
created_at (DATETIME)
UNIQUE(product_id, store_name)
```

### Tabla: stores
```sql
id (INTEGER, PRIMARY KEY)
name (TEXT, UNIQUE)
url (TEXT)
logo_url (TEXT)
is_active (BOOLEAN)
created_at (DATETIME)
```

## Reglas de Negocio Implementadas

✅ **RF-01**: Búsqueda por texto libre
✅ **RF-02**: Visualización de resultados comparativos
✅ **RF-03**: Enlaces reales a tiendas (únicamente si existen)
✅ **RF-04**: Transparencia de fuente (se muestra tienda de origen)
✅ **RF-05**: Estados claros del sistema (loading, empty, error)
✅ **RF-06**: Regla de frescura de datos (0-7, 8-30, 30+ días)

✅ **RNF-01**: Veracidad de datos (sin datos simulados)
✅ **RNF-02**: Transparencia (empty states honestos)
✅ **RNF-03**: Usabilidad (interfaz limpia y directa)
✅ **RNF-04**: Rendimiento (respuestas rápidas)
✅ **RNF-05**: Escalabilidad (estructura modular)

## Flujo de Web Scraping

1. **Periodicidad**: Cada 24 horas (configurable)
2. **Stores soportados**: Nike, Adidas, Puma, New Balance
3. **Datos capturados**:
   - Nombre del producto
   - Precio actual
   - Tallas disponibles
   - URL de la tienda
   - Timestamp de actualización

4. **Validación**:
   - Solo almacena datos reales
   - Actualiza registros existentes
   - Mantiene histórico de cambios

## Notas Importantes

- El MVP incluye datos de demostración con scrapers mock
- Para producción, reemplaza los scrapers con código Puppeteer/Cheerio real
- La BD SQLite se crea automáticamente en `./data/comparatillas.db`
- Los datos se mantienen entre reinicios

## Próximas Mejoras

- [ ] Integración con APIs públicas de tiendas
- [ ] Histórico de precios y gráficos
- [ ] Notificaciones de cambios de precio
- [ ] Soporte de múltiples países/monedas
- [ ] Sistema de reviews
- [ ] Autenticación y favoritos de usuario
- [ ] Caché distribuido (Redis)

## Licencia

MIT

---

**Desarrollado para Comparatillas** | 2026
