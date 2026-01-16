# 🚀 Deployment Guide - MVP Production

## Pre-requisitos

- Node.js 18+ y npm
- API Key de Bing Web Search (opcional pero recomendado)
- Servidor con acceso a internet (para Bing API calls)

## 1. Preparar Ambiente de Producción

### A. Variables de Entorno

```bash
# backend/.env
PORT=8000
NODE_ENV=production
DATABASE_PATH=./data/comparatillas.db
BING_SEARCH_API_KEY=<your-bing-api-key>
SERPAPI_API_KEY=<optional-serpapi-key>
MVP_MODE=true
```

### B. Instalar Dependencias

```bash
# Backend
cd backend
npm ci  # usa package-lock.json

# Frontend
cd frontend
npm ci
```

## 2. Build

```bash
# Backend
cd backend
npm run build
# Output: dist/server.js

# Frontend
cd frontend
npm run build
# Output: dist/ (archivos estáticos)
```

## 3. Iniciar en Producción

### Opción A: Node.js Directo

```bash
# Backend
cd backend
PORT=8000 NODE_ENV=production node dist/server.js

# Frontend (servir archivos estáticos)
cd frontend
npx serve -s dist -l 3000
```

### Opción B: PM2 (Recomendado)

```bash
npm install -g pm2

# Backend
cd backend
pm2 start dist/server.js --name "comparatillas-api" --env production

# Frontend
cd frontend
pm2 serve dist 3000 --spa --name "comparatillas-web"

# Monitoreo
pm2 status
pm2 logs comparatillas-api
```

### Opción C: Docker

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Backend
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --only=production

COPY backend/dist ./backend/dist

# Frontend
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci --only=production

COPY frontend/dist ./frontend/dist

EXPOSE 8000 3000

CMD ["node", "backend/dist/server.js"]
```

## 4. Nginx Reverse Proxy (Recomendado)

```nginx
server {
    listen 80;
    server_name example.com;

    # Redirigir HTTP a HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name example.com;

    # SSL certs (let's encrypt)
    ssl_certificate /etc/letsencrypt/live/example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/example.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/comparatillas/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Health check
    location /health {
        proxy_pass http://localhost:8000/api/health;
    }
}
```

## 5. Database Setup (Importante)

```bash
# Backend crea DB automáticamente
# Pero asegúrate de que el directorio exista:
mkdir -p backend/data

# Verificar que se creó:
ls -la backend/data/comparatillas.db
```

## 6. Monitoreo

### Logs del Backend
```bash
# PM2
pm2 logs comparatillas-api

# Directamente
tail -f /var/log/comparatillas/api.log
```

### Health Check
```bash
# Verificar que backend está up
curl https://example.com/api/health

# Respuesta esperada:
# {"status":"ok"}
```

### Búsqueda de Prueba
```bash
curl "https://example.com/api/search?q=Nike+Air+Max+90" | jq '.results | length'
# Debe devolver > 0
```

## 7. Scaling (Si es necesario)

### Backend con Load Balancer
```nginx
upstream comparatillas_api {
    server localhost:8000;
    server localhost:8001;
    server localhost:8002;
}

location /api/ {
    proxy_pass http://comparatillas_api;
}
```

### Múltiples instancias con PM2
```bash
pm2 start backend/dist/server.js -i max --name "comparatillas-api"
```

## 8. CI/CD Setup (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy MVP

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Build Backend
        run: |
          cd backend
          npm ci
          npm run build
      
      - name: Build Frontend
        run: |
          cd frontend
          npm ci
          npm run build
      
      - name: Deploy to Server
        run: |
          # Usar SSH/SCP para subir archivos
          # O usar servicios como Vercel, Netlify, etc.
```

## 9. Checklist Pre-Deployment

- [ ] Variables de entorno configuradas
- [ ] Base de datos inicializada
- [ ] Backend compila sin errores
- [ ] Frontend compila sin errores
- [ ] Test local en producción: `NODE_ENV=production npm start`
- [ ] SSL certificate configurado (HTTPS)
- [ ] Nginx reverse proxy configurado
- [ ] PM2 o equiv. para auto-restart
- [ ] Logs configurados y monitoreados
- [ ] Backups de base de datos scheduled
- [ ] Health checks configurados
- [ ] Documentación de runbooks lista

## 10. Troubleshooting

### Backend no inicia
```bash
# Ver error
node dist/server.js

# Verificar puerto disponible
lsof -i :8000

# Limpiar y reintentar
rm -rf node_modules dist
npm ci
npm run build
```

### Frontend no carga
```bash
# Verificar que dist/ fue creado
ls frontend/dist/

# Verificar Nginx
nginx -t
sudo systemctl reload nginx
```

### API requests lentas
```bash
# Verificar si Bing está configurado
echo $BING_SEARCH_API_KEY

# Si no, está usando SearchProvider (más lento)
# Configurar Bing API key y reiniciar
```

### Database corrupta
```bash
# Backup actual
cp backend/data/comparatillas.db backend/data/comparatillas.db.bak

# Eliminar DB
rm backend/data/comparatillas.db

# Reiniciar backend (recrea DB)
pm2 restart comparatillas-api
```

## 11. Performance Tips

1. **Usar Bing API Key** (~1-2s vs ~2-3s con fallback)
2. **Habilitar caché** en Nginx para `/api/search` (TTL: 3600s)
3. **Compresión Gzip** en Nginx
4. **CDN** para archivos estáticos (frontend/dist/)
5. **Database indexes** en base de datos (si escalas)

```nginx
# Cache en Nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m;

location /api/search {
    proxy_cache api_cache;
    proxy_cache_valid 200 1h;
    proxy_cache_key "$scheme$request_method$host$request_uri";
}
```

## 12. Monitoreo en Producción

### Uptime Monitoring
```bash
# Usar servicio como UptimeRobot o Datadog
# URL a monitorear: https://example.com/api/health
```

### Error Tracking
```bash
# Integrar Sentry o similar
npm install @sentry/node
```

### Analytics
```bash
# Agregar Google Analytics al frontend
# Track búsquedas exitosas y empty states
```

---

**Status**: ✅ **LISTO PARA PRODUCCIÓN**

Sigue esta guía y tendrás el MVP en producción en ~1 hora.
