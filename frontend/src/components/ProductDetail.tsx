import React from 'react';

interface Listing {
  id: number;
  product_id: number;
  store_name: string;
  price: number;
  sizes: string;
  url: string;
  in_stock: boolean;
  last_checked_at: string;
}

interface ProductDetailProps {
  product: any;
}

const getDataFreshness = (lastCheckedAt: string): { status: string; label: string; color: string } => {
  const lastChecked = new Date(lastCheckedAt);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - lastChecked.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff <= 7) {
    return { status: 'updated', label: 'Actualizado', color: '#4caf50' };
  }
  if (daysDiff <= 30) {
    return { status: 'outdated', label: 'Puede estar desactualizado', color: '#ff9800' };
  }
  return { status: 'very_outdated', label: 'Desactualizado', color: '#f44336' };
};

const getFreshnessFromStatus = (status: string): { label: string; color: string } => {
  switch(status) {
    case 'updated':
      return { label: 'Actualizado', color: '#4caf50' };
    case 'outdated':
      return { label: 'Puede estar desactualizado', color: '#ff9800' };
    case 'very_outdated':
      return { label: 'Desactualizado', color: '#f44336' };
    default:
      return { label: 'Sin información', color: '#999' };
  }
};

const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
  if (!product.listings || product.listings.length === 0) {
    return (
      <div className="product-detail-empty">
        <p>Sin disponibilidad de datos</p>
      </div>
    );
  }

  const minPrice = Math.min(...product.listings.map((l: any) => l.price));

  return (
    <div className="product-detail">
      <div className="product-detail-header">
        <h3>{product.name}</h3>
        <p className="product-brand">{product.brand}</p>
      </div>

      <div className="product-detail-content">
        <div className="price-section">
          <p className="min-price">desde ${minPrice.toLocaleString('es-CL')}</p>
          <p className="available-stores">{product.listings.length} tienda{product.listings.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="listings-comparison">
          {product.listings.map((listing: any) => {
            const freshness = listing.freshness 
              ? getFreshnessFromStatus(listing.freshness)
              : getDataFreshness(listing.last_checked_at);
            const sizes = listing.sizes ? listing.sizes.split(',').map((s: string) => s.trim()) : [];

            return (
              <div key={listing.id} className="listing-card">
                <div className="listing-header">
                  <h4>{listing.store_name}</h4>
                  <span className="listing-price">${listing.price.toLocaleString('es-CL', {minimumFractionDigits: 0, maximumFractionDigits: 0})}</span>
                </div>

                <div className="listing-details">
                  <div className="sizes-available">
                    <p className="label">Tallas disponibles:</p>
                    <div className="size-tags">
                      {sizes.length > 0 ? (
                        sizes.map((size: string, idx: number) => (
                          <span key={idx} className="size-tag">
                            {size}
                          </span>
                        ))
                      ) : (
                        <span className="no-sizes">Sin información</span>
                      )}
                    </div>
                  </div>

                  <div className="data-freshness">
                    <span
                      className="freshness-badge"
                      style={{ backgroundColor: freshness.color }}
                    >
                      {freshness.label}
                    </span>
                  </div>

                  {listing.url && (
                    <a href={listing.url} target="_blank" rel="noopener noreferrer" className="cta-link">
                      Ver en {listing.store_name} →
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
