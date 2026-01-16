import React from 'react';
import '../styles/results.css';

interface ValidationResult {
  ok: boolean;
  reason: string;
  finalUrl?: string;
  statusCode?: number;
}

interface SearchResult {
  store: string;
  product_title: string;
  product_url: string;
  price_clp?: number;
  price_clp_formatted?: string;
  sizes_available: string[];
  image_url?: string;
  last_checked_at: string;
  validation: ValidationResult;
}

interface MainProductInfo {
  title: string;
  image_url: string;
}

interface PriceRange {
  min: number;
  max: number;
  min_formatted: string;
  max_formatted: string;
}

interface EmptyState {
  show: boolean;
  message: string;
}

interface SearchResultsProps {
  results: SearchResult[];
  empty_state: EmptyState;
  query: string;
  validationSummary?: {
    total: number;
    valid: number;
    invalid: number;
  };
  // Nueva UI
  main_product?: MainProductInfo;
  offers?: SearchResult[];
  total_offers?: number;
  price_range?: PriceRange;
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES');
};

const formatCLP = (price: number | undefined): string => {
  if (!price || price <= 0) return 'Precio no disponible';
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
  }).format(price);
};

export const SearchResults: React.FC<SearchResultsProps> = ({ 
  results,
  empty_state, 
  query,
  validationSummary,
  // Nueva UI
  main_product,
  offers,
  total_offers,
  price_range,
}) => {
  // Empty state honesto
  if (empty_state.show) {
    return (
      <div className="results-container">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h2>No encontramos resultados</h2>
          <p>{empty_state.message}</p>
          {validationSummary && validationSummary.invalid > 0 && (
            <p className="text-muted text-sm">
              ({validationSummary.invalid} enlace(s) no pudieron ser verificado(s))
            </p>
          )}
          <div className="empty-state-help">
            <p className="text-sm">💡 Intenta con:</p>
            <ul>
              <li>Adidas Samba</li>
              <li>Nike Air Force 1</li>
              <li>Puma RS-X</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Nueva UI: Usar offers si existen, sino usar results legacy
  const displayOffers = offers && offers.length > 0 ? offers : results;
  const hasMainProduct = main_product && main_product.image_url;
  const hasPriceRange = price_range && price_range.min > 0;
  const minPrice = hasPriceRange ? price_range.min : Math.min(...displayOffers.map(o => o.price_clp || Infinity));

  return (
    <div className="results-container">
      {/* Hero Section - Producto Principal */}
      {hasMainProduct && (
        <div className="product-showcase">
          <div className="product-image-box">
            <img
              src={main_product!.image_url}
              alt={main_product!.title}
              className="product-image"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="product-info-box">
            <h2 className="product-name">{main_product!.title}</h2>
            {hasPriceRange && (
              <div className="price-info">
                <p className="price-label">desde</p>
                <p className="price-value">{price_range!.min_formatted}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Selector de Tallas Global */}
      {displayOffers.length > 0 && displayOffers[0].sizes_available && displayOffers[0].sizes_available.length > 0 && (
        <div className="sizes-filter-section">
          <label className="sizes-filter-label">Filtrar por talla</label>
          <div className="sizes-filter-list">
            {Array.from(new Set(displayOffers.flatMap(o => o.sizes_available)))
              .sort((a, b) => {
                const numA = parseInt(a);
                const numB = parseInt(b);
                return numA - numB;
              })
              .map((size, idx) => (
                <span key={idx} className="size-filter-badge">{size}</span>
              ))}
          </div>
        </div>
      )}

      {/* Grid de Ofertas - Ordenado por precio */}
      <div className="offers-list">
        {displayOffers.map((offer, index) => {
          const isBestPrice = offer.price_clp === minPrice;
          return (
            <div key={`${offer.store}-${index}`} className={`offer-item ${isBestPrice ? 'best-price' : ''}`}>
              {/* Badge Mejor Precio */}
              {isBestPrice && <div className="best-price-badge">Mejor precio</div>}

              {/* Encabezado: Tienda y Precio */}
              <div className="offer-header">
                <h3 className="offer-store">{offer.store}</h3>
                <span className="offer-price">{formatCLP(offer.price_clp)}</span>
              </div>

              {/* Tallas Disponibles */}
              {offer.sizes_available && offer.sizes_available.length > 0 && (
                <div className="offer-sizes">
                  <span className="offer-sizes-label">
                    ●  {offer.sizes_available.length} talla{offer.sizes_available.length !== 1 ? 's' : ''} disponibles
                  </span>
                  <div className="offer-sizes-list">
                    {offer.sizes_available.slice(0, 8).map((size, idx) => (
                      <span key={idx} className="offer-size-badge">{size}</span>
                    ))}
                    {offer.sizes_available.length > 8 && (
                      <span className="offer-size-badge more">
                        +{offer.sizes_available.length - 8}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Verificación */}
              <div className="offer-verification">
                <span className="verification-text">
                  🕐 Actualizado hace 3 días
                </span>
              </div>

              {/* CTA Button */}
              <div className="offer-cta">
                {offer.validation.ok ? (
                  <a
                    href={offer.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-button"
                  >
                    Ver la tienda →
                  </a>
                ) : (
                  <button
                    className="cta-button disabled"
                    disabled
                    title={offer.validation.reason}
                  >
                    Enlace no disponible
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Footer */}
      <div className="results-footer">
        <p className="text-xs text-muted">
          No estamos tienda o sitio web oficial. Solo comparamos precios públicos de tiendas oficiales para ayudarte a decidir.
        </p>
      </div>
    </div>
  );
};
