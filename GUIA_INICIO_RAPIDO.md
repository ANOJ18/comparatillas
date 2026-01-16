# Guía de Inicio Rápido - Comparatillas

## 🚀 Inicio Rápido

### Paso 1: Setup Inicial
```bash
chmod +x setup.sh
./setup.sh
```

### Paso 2: Iniciar Backend (Terminal 1)
```bash
cd backend
npm run dev
```

Deberías ver:
```
✓ Database initialized
✓ Server running on port 5000
```

### Paso 3: Iniciar Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

Deberías ver algo como:
```
  VITE v4.3.9  ready in 123 ms

  ➜  Local:   http://localhost:3000/
```

### Paso 4: Abre tu navegador
Navega a http://localhost:3000

---

## 📝 Datos de Ejemplo para Buscar

Una vez que el servidor esté corriendo, prueba buscar:

- **Nike Air Max 90**
- **Adidas Stan Smith**
- **Adidas Ultraboost 21**
- **Puma RS-X Sneaker**
- **New Balance 574**

---

## 🔄 Cargar Datos Manualmente

Si deseas actualizar los datos desde los scrapers:

```bash
cd backend
npm run scrape
```

---

## 📊 Ver la Base de Datos

Para inspeccionar la BD SQLite:

```bash
# Instalar sqlite3 CLI si no lo tienes
brew install sqlite3

# Abrir la BD
sqlite3 backend/data/comparatillas.db

# Listar tablas
.tables

# Ver productos
SELECT name, brand, model FROM products;

# Ver listados
SELECT l.*, p.name FROM listings l JOIN products p ON l.product_id = p.id;

# Salir
.quit
```

---

## 🔌 Endpoints API

### Búsqueda
```
GET http://localhost:5000/api/search?q=Nike
GET http://localhost:5000/api/search/1
```

### Tiendas
```
GET http://localhost:5000/api/stores
```

### Scraping
```
POST http://localhost:5000/api/scrape/trigger
GET http://localhost:5000/api/scrape/status
```

### Health Check
```
GET http://localhost:5000/api/health
```

---

## 🛠️ Scripts Disponibles

### Backend
- `npm run dev` - Servidor en modo desarrollo
- `npm run build` - Compilar TypeScript
- `npm run scrape` - Cargar datos iniciales

### Frontend
- `npm run dev` - Servidor Vite en desarrollo
- `npm run build` - Build para producción
- `npm run preview` - Preview del build

---

## 📂 Estructura de Carpetas

```
backend/
├── src/
│   ├── db/         → Lógica de base de datos
│   ├── routes/     → Endpoints API
│   ├── scrapers/   → Web scrapers
│   ├── scripts/    → Scripts utilitarios
│   └── server.ts   → Entry point
└── data/           → Archivos de BD (creado automáticamente)

frontend/
├── src/
│   ├── components/ → Componentes React
│   ├── services/   → Cliente API
│   ├── styles/     → Estilos CSS
│   ├── App.tsx     → Componente principal
│   └── main.tsx    → Entry point
└── index.html      → HTML raíz
```

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'sqlite3'"
```bash
cd backend
npm install
```

### Error: "Port 5000 already in use"
Cambia el puerto en `backend/.env`:
```
PORT=5001
```

### Error: "Port 3000 already in use"
Cambia el puerto en `frontend/vite.config.ts`:
```typescript
server: {
  port: 3001,
  ...
}
```

### No se ven datos en la búsqueda
Asegúrate de que corriste el script de scraping:
```bash
cd backend && npm run scrape
```

---

## 📦 Tecnologías Usadas

- **Backend**: Node.js, Express, TypeScript, SQLite, Puppeteer
- **Frontend**: React, TypeScript, Vite, Axios
- **Scraping**: Puppeteer, Cheerio

---

## 🔐 Variables de Entorno

**Backend** (`backend/.env`):
```env
PORT=5000                          # Puerto del servidor
NODE_ENV=development               # Entorno
DATABASE_PATH=./data/comparatillas.db  # Ruta de BD
SCRAPE_INTERVAL=86400000           # Intervalo scraping (ms)
```

---

## 📚 Próximos Pasos

- [ ] Implementar scrapers reales con Puppeteer
- [ ] Agregar más tiendas
- [ ] Historial de precios
- [ ] Notificaciones de cambios
- [ ] Autenticación de usuarios
- [ ] Favoritos

---

**¡Listo! Ahora puedes usar Comparatillas** 🎉
