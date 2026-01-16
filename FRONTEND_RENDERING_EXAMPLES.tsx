/**
 * EJEMPLOS DE RENDERIZACIÓN EN FRONTEND
 * Cómo React renderiza los diferentes tipos de respuesta de Apify
 */

// ========================================
// CASO 1: BÚSQUEDA EXITOSA
// ========================================

/**
 * Respuesta de Apify:
 * {
 *   "query": "Nike Air Force 1",
 *   "trend_match": true,
 *   "results": [
 *     {
 *       "store": "Falabella",
 *       "product_title": "Nike Air Force 1 '07 Blanco",
 *       "product_url": "https://www.falabella.com/...",
 *       "image_url": "https://images.falabella.com/...",
 *       "price_clp": 89990,
 *       "currency": "CLP",
 *       "last_checked_at": "2026-01-15T10:32:45Z"
 *     }
 *   ],
 *   "empty_state": { "show": false, "message": "" }
 * }
 */

export function SearchResultsSuccess() {
  return (
    <div className="search-results">
      <h2>Resultados para: "Nike Air Force 1"</h2>
      
      {/* Tarjeta de producto */}
      <div className="result-card">
        <div className="store-badge">Falabella</div>
        
        {/* Imagen: solo si image_url existe */}
        <div className="product-image">
          <img 
            src="https://images.falabella.com/..." 
            alt="Nike Air Force 1 '07 Blanco"
          />
        </div>
        
        {/* Título: siempre existe (validado) */}
        <h3 className="product-title">
          Nike Air Force 1 '07 Blanco
        </h3>
        
        {/* Precio: solo si price_clp existe */}
        <div className="product-price">
          <span className="currency">CLP</span>
          <span className="amount">89.990</span>
        </div>
        
        {/* Timestamp: siempre existe */}
        <small className="last-updated">
          Actualizado: 15 de enero 10:32
        </small>
        
        {/* CTA: solo si product_url existe (siempre sí) */}
        <a 
          href="https://www.falabella.com/..." 
          className="cta-button"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver en Falabella →
        </a>
      </div>
    </div>
  );
}

// ========================================
// CASO 2: PARTIAL DATA (sin imagen)
// ========================================

/**
 * Respuesta de Apify:
 * {
 *   "store": "Ripley",
 *   "product_title": "Nike Air Force 1 Low",
 *   "product_url": "https://www.ripley.cl/...",
 *   "image_url": undefined,  // ❌ NO EXISTE
 *   "price_clp": 94990,
 *   ...
 * }
 */

export function SearchResultsWithoutImage() {
  return (
    <div className="result-card">
      <div className="store-badge">Ripley</div>
      
      {/* Imagen: NO RENDERIZAR si no existe */}
      {/* <div className="product-image">... */}
      
      {/* Mostrar placeholder de "sin imagen" opcional */}
      <div className="product-image placeholder">
        <p>Imagen no disponible</p>
      </div>
      
      <h3 className="product-title">
        Nike Air Force 1 Low
      </h3>
      
      <div className="product-price">
        <span className="currency">CLP</span>
        <span className="amount">94.990</span>
      </div>
      
      <small className="last-updated">
        Actualizado: 15 de enero 10:32
      </small>
      
      <a 
        href="https://www.ripley.cl/..." 
        className="cta-button"
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver en Ripley →
      </a>
    </div>
  );
}

// ========================================
// CASO 3: PARTIAL DATA (sin precio)
// ========================================

/**
 * Respuesta de Apify:
 * {
 *   "store": "Xtreme",
 *   "product_title": "Nike Air Force 1",
 *   "product_url": "https://xtreme.cl/...",
 *   "image_url": "https://cdn.xtreme.cl/...",
 *   "price_clp": undefined,  // ❌ NO EXISTE
 *   ...
 * }
 */

export function SearchResultsWithoutPrice() {
  return (
    <div className="result-card">
      <div className="store-badge">Xtreme</div>
      
      <div className="product-image">
        <img 
          src="https://cdn.xtreme.cl/..." 
          alt="Nike Air Force 1"
        />
      </div>
      
      <h3 className="product-title">
        Nike Air Force 1
      </h3>
      
      {/* Precio: NO RENDERIZAR si no existe */}
      {/* <div className="product-price">... */}
      
      {/* Mostrar "precio no disponible" si es necesario */}
      <div className="product-price unavailable">
        <p>Precio no disponible</p>
      </div>
      
      <small className="last-updated">
        Actualizado: 15 de enero 10:32
      </small>
      
      <a 
        href="https://xtreme.cl/..." 
        className="cta-button"
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver en Xtreme →
      </a>
    </div>
  );
}

// ========================================
// CASO 4: NO TREND MATCH
// ========================================

/**
 * Respuesta de Apify:
 * {
 *   "query": "zapatillas xyz marca desconocida",
 *   "trend_match": false,
 *   "results": [],
 *   "empty_state": {
 *     "show": true,
 *     "message": "Este modelo no está en nuestro catálogo..."
 *   }
 * }
 */

export function SearchNoTrendMatch() {
  return (
    <div className="search-results empty-state">
      <div className="empty-state-container">
        <div className="icon">❓</div>
        <h2>Modelo no reconocido</h2>
        <p>
          Este modelo no está en nuestro catálogo de tendencias.
          Busca modelos populares como:
        </p>
        <ul className="popular-models">
          <li>Nike Air Force 1</li>
          <li>Nike Air Max 90</li>
          <li>Adidas Stan Smith</li>
          <li>Adidas Ultraboost</li>
          <li>Puma RS-X</li>
          <li>New Balance 990v5</li>
        </ul>
      </div>
    </div>
  );
}

// ========================================
// CASO 5: TREND MATCH PERO SIN RESULTADOS
// ========================================

/**
 * Respuesta de Apify:
 * {
 *   "query": "Adidas Ultraboost 2030",
 *   "trend_match": true,
 *   "trend_product": {
 *     "brand": "Adidas",
 *     "model": "Ultraboost"
 *   },
 *   "results": [],  // ❌ ARRAY VACÍO
 *   "empty_state": {
 *     "show": true,
 *     "message": "No encontramos este modelo en las tiendas..."
 *   }
 * }
 */

export function SearchTrendMatchNoResults() {
  return (
    <div className="search-results empty-state">
      <div className="empty-state-container">
        <div className="icon">🔍</div>
        <h2>Adidas Ultraboost 2030</h2>
        <p>No encontramos este modelo en las tiendas participantes.</p>
        
        <div className="suggestions">
          <p>Intenta con:</p>
          <ul>
            <li>
              <a href="#search" onClick={() => search("Adidas Ultraboost")}>
                Adidas Ultraboost (versión actual)
              </a>
            </li>
            <li>
              <a href="#search" onClick={() => search("Nike Air Max 270")}>
                Nike Air Max 270
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ========================================
// CASO 6: LOADING STATE
// ========================================

export function SearchLoading() {
  return (
    <div className="search-results loading">
      <div className="loading-container">
        <div className="spinner">⏳</div>
        <p>Buscando resultados...</p>
        <p className="subtext">
          Conectando con Apify para traer datos reales
        </p>
      </div>
    </div>
  );
}

// ========================================
// CASO 7: ERROR
// ========================================

export function SearchError() {
  return (
    <div className="search-results error">
      <div className="error-container">
        <div className="icon">⚠️</div>
        <h2>Ocurrió un error</h2>
        <p>No pudimos completar tu búsqueda.</p>
        
        <div className="troubleshooting">
          <p>Intenta:</p>
          <ul>
            <li>✓ Revisar tu conexión a internet</li>
            <li>✓ Recargar la página</li>
            <li>✓ Intentar más tarde</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

// ========================================
// HOOK COMPLETO PARA RENDER
// ========================================

import React from 'react';
import { useApifySearch } from './apifySearch';

export function SearchContainer() {
  const { results, loading, error, emptyState, search } = useApifySearch();
  const [query, setQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    search(query);
  };

  return (
    <div className="search-container">
      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Busca una zapatilla..."
        />
        <button type="submit">Buscar</button>
      </form>

      {/* Mostrar estado según respuesta de Apify */}

      {loading && <SearchLoading />}

      {error && <SearchError />}

      {!loading && !error && emptyState.show && (
        <div className="empty-state">
          <p>{emptyState.message}</p>
        </div>
      )}

      {!loading && !error && results.length > 0 && (
        <div className="results-grid">
          {results.map((result, index) => (
            <div key={index} className="result-card">
              <div className="store-badge">{result.store}</div>

              {/* Imagen */}
              {result.image_url && (
                <div className="product-image">
                  <img src={result.image_url} alt={result.product_title} />
                </div>
              )}

              {/* Título */}
              <h3 className="product-title">{result.product_title}</h3>

              {/* Precio */}
              {result.price_clp !== undefined && (
                <div className="product-price">
                  <span className="currency">CLP</span>
                  <span className="amount">
                    {result.price_clp.toLocaleString('es-CL')}
                  </span>
                </div>
              )}

              {/* Timestamp */}
              <small className="last-updated">
                Actualizado: {new Date(result.last_checked_at).toLocaleString('es-CL')}
              </small>

              {/* CTA */}
              {result.product_url && (
                <a
                  href={result.product_url}
                  className="cta-button"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ver en {result.store} →
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========================================
// CSS MINIMAL
// ========================================

const styles = `
.search-results {
  padding: 2rem;
}

.result-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.store-badge {
  display: inline-block;
  background: #2c3e50;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.product-image {
  width: 100%;
  height: 200px;
  background: #f5f5f5;
  border-radius: 4px;
  margin-bottom: 1rem;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-image.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.product-title {
  font-size: 1.1rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.product-price {
  font-size: 1.25rem;
  color: #e74c3c;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.product-price .currency {
  font-size: 0.85rem;
  margin-right: 0.25rem;
}

.product-price.unavailable {
  color: #999;
  font-size: 0.95rem;
  font-weight: normal;
}

.last-updated {
  display: block;
  color: #999;
  font-size: 0.85rem;
  margin-bottom: 1rem;
}

.cta-button {
  display: inline-block;
  background: #3498db;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  text-decoration: none;
  font-weight: bold;
  transition: background 0.3s;
}

.cta-button:hover {
  background: #2980b9;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #666;
}

.empty-state .icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.loading .spinner {
  font-size: 2rem;
  margin-bottom: 1rem;
  animation: spin 1s infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;
