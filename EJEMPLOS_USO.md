# Ejemplos de Uso - Comparatillas API

## 🧪 Pruebas desde Terminal

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

**Respuesta:**
```json
{"status":"ok"}
```

---

## 🔍 Búsquedas

### Buscar Nike
```bash
curl "http://localhost:5000/api/search?q=Nike"
```

**Respuesta:**
```json
{
  "query": "Nike",
  "results": [
    {
      "id": 1,
      "name": "Nike Air Max 90",
      "brand": "Nike",
      "model": "Air Max 90",
      "image_url": null,
      "listings": [
        {
          "id": 1,
          "product_id": 1,
          "store_name": "Nike",
          "price": 129.99,
          "sizes": "6,7,8,9,10,11,12,13",
          "url": "https://www.nike.com",
          "in_stock": true,
          "last_checked_at": "2026-01-13T15:30:00.000Z",
          "freshness": "updated"
        },
        {
          "id": 4,
          "product_id": 1,
          "store_name": "Adidas",
          "price": 139.99,
          "sizes": "6,7,8,9,10,11,12,13",
          "url": "https://www.adidas.com",
          "in_stock": true,
          "last_checked_at": "2026-01-13T15:30:00.000Z",
          "freshness": "updated"
        }
      ]
    },
    {
      "id": 2,
      "name": "Nike Air Force 1",
      "brand": "Nike",
      "model": "Air Force 1",
      "image_url": null,
      "listings": [...]
    }
  ],
  "status": "success",
  "total": 3
}
```

### Buscar Adidas Stan Smith
```bash
curl "http://localhost:5000/api/search?q=Stan"
```

### Buscar con término parcial
```bash
curl "http://localhost:5000/api/search?q=Max"
```

---

## 📦 Obtener Detalle de Producto

### Buscar por ID
```bash
curl "http://localhost:5000/api/search/1"
```

**Respuesta:**
```json
{
  "product": {
    "id": 1,
    "name": "Nike Air Max 90",
    "brand": "Nike",
    "model": "Air Max 90",
    "image_url": null,
    "listings": [
      {
        "id": 1,
        "product_id": 1,
        "store_name": "Nike",
        "price": 129.99,
        "sizes": "6,7,8,9,10,11,12,13",
        "url": "https://www.nike.com",
        "in_stock": true,
        "last_checked_at": "2026-01-13T15:30:00.000Z",
        "freshness": "updated"
      },
      {
        "id": 4,
        "product_id": 1,
        "store_name": "Adidas",
        "price": 139.99,
        "sizes": "6,7,8,9,10,11,12,13",
        "url": "https://www.adidas.com",
        "in_stock": true,
        "last_checked_at": "2026-01-13T15:30:00.000Z",
        "freshness": "updated"
      },
      {
        "id": 7,
        "product_id": 1,
        "store_name": "Puma",
        "price": 149.99,
        "sizes": "6,7,8,9,10,11,12,13",
        "url": "https://www.puma.com",
        "in_stock": true,
        "last_checked_at": "2026-01-13T15:30:00.000Z",
        "freshness": "updated"
      }
    ]
  },
  "status": "success"
}
```

---

## 🏪 Listar Tiendas

```bash
curl "http://localhost:5000/api/stores"
```

**Respuesta:**
```json
{
  "stores": [
    {
      "id": 1,
      "name": "Nike",
      "url": "https://www.nike.com",
      "logo_url": null,
      "is_active": 1
    },
    {
      "id": 2,
      "name": "Adidas",
      "url": "https://www.adidas.com",
      "logo_url": null,
      "is_active": 1
    },
    {
      "id": 3,
      "name": "Puma",
      "url": "https://www.puma.com",
      "logo_url": null,
      "is_active": 1
    },
    {
      "id": 4,
      "name": "New Balance",
      "url": "https://www.newbalance.com",
      "logo_url": null,
      "is_active": 1
    }
  ],
  "total": 4,
  "status": "success"
}
```

---

## 🔄 Scraping

### Disparar Scraping Manual
```bash
curl -X POST "http://localhost:5000/api/scrape/trigger"
```

**Respuesta:**
```json
{
  "status": "scraping_started",
  "message": "Web scraping job has been initiated"
}
```

### Ver Estado
```bash
curl "http://localhost:5000/api/scrape/status"
```

**Respuesta:**
```json
{
  "status": "operational",
  "lastScrape": "2026-01-13T15:30:00.000Z",
  "stores": ["Nike", "Adidas", "Puma", "New Balance"]
}
```

---

## 📊 Casos de Uso con JavaScript

### 1. Buscar desde JavaScript
```javascript
const query = 'Nike';
const response = await fetch(`/api/search?q=${query}`);
const data = await response.json();

console.log(`Encontrados ${data.total} productos:`);
data.results.forEach(product => {
  console.log(`- ${product.name} (${product.listings.length} tiendas)`);
});
```

### 2. Obtener precio más bajo
```javascript
const response = await fetch(`/api/search/1`);
const data = await response.json();
const listings = data.product.listings;

const cheapest = listings.reduce((a, b) => 
  a.price < b.price ? a : b
);

console.log(`Mejor precio: $${cheapest.price} en ${cheapest.store_name}`);
```

### 3. Filtrar por frescura
```javascript
const response = await fetch(`/api/search?q=Adidas`);
const data = await response.json();

const updated = data.results.flatMap(p => 
  p.listings.filter(l => l.freshness === 'updated')
);

console.log(`${updated.length} precios actualizados encontrados`);
```

---

## 🌐 Casos de Uso con React

### Component Ejemplo
```typescript
import { useEffect, useState } from 'react';

export function ProductComparison({ productId }: { productId: number }) {
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`/api/search/${productId}`)
      .then(res => res.json())
      .then(data => setProduct(data.product));
  }, [productId]);

  if (!product) return <div>Cargando...</div>;

  return (
    <div>
      <h2>{product.name}</h2>
      <table>
        <thead>
          <tr>
            <th>Tienda</th>
            <th>Precio</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {product.listings.map(listing => (
            <tr key={listing.id}>
              <td>{listing.store_name}</td>
              <td>${listing.price}</td>
              <td>
                <a href={listing.url} target="_blank">
                  Ver oferta
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

## 🛠️ Testear con Postman

### Importar Collection
```json
{
  "info": {
    "name": "Comparatillas API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Search",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:5000/api/search?q=Nike",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "search"],
          "query": [{"key": "q", "value": "Nike"}]
        }
      }
    },
    {
      "name": "Get Product",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:5000/api/search/1",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "search", "1"]
        }
      }
    },
    {
      "name": "Get Stores",
      "request": {
        "method": "GET",
        "url": {
          "raw": "http://localhost:5000/api/stores",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "stores"]
        }
      }
    },
    {
      "name": "Trigger Scraping",
      "request": {
        "method": "POST",
        "url": {
          "raw": "http://localhost:5000/api/scrape/trigger",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "scrape", "trigger"]
        }
      }
    }
  ]
}
```

---

## 🧪 Pruebas de Errores

### Búsqueda sin resultado
```bash
curl "http://localhost:5000/api/search?q=ZapatillasInexistentes"
```

**Respuesta:**
```json
{
  "query": "ZapatillasInexistentes",
  "results": [],
  "status": "empty"
}
```

### Producto inexistente
```bash
curl "http://localhost:5000/api/search/99999"
```

**Respuesta:**
```json
{"error":"Product not found"}
```

### Búsqueda sin parámetro
```bash
curl "http://localhost:5000/api/search"
```

**Respuesta:**
```json
{"error":"Search query required"}
```

---

## 📈 Respuestas Esperadas por Endpoint

### Search Success (200)
```json
{
  "query": "string",
  "results": [Product],
  "status": "success",
  "total": number
}
```

### Search Empty (200)
```json
{
  "query": "string",
  "results": [],
  "status": "empty"
}
```

### Search Error (500)
```json
{
  "error": "Search failed",
  "status": "error"
}
```

### Get Stores Success (200)
```json
{
  "stores": [Store],
  "total": number,
  "status": "success"
}
```

---

## 💡 Tips para Testing

1. **Usa jq para formatear JSON**
   ```bash
   curl http://localhost:5000/api/search?q=Nike | jq .
   ```

2. **Guarda respuestas en archivos**
   ```bash
   curl http://localhost:5000/api/search?q=Nike > nike-results.json
   ```

3. **Automatiza tests**
   ```bash
   #!/bin/bash
   queries=("Nike" "Adidas" "Puma")
   for q in "${queries[@]}"; do
     curl -s "http://localhost:5000/api/search?q=$q" | jq .total
   done
   ```

4. **Monitorea el servidor**
   ```bash
   watch -n 5 curl -s http://localhost:5000/api/health
   ```

---

**Listo para hacer pruebas** ✅
