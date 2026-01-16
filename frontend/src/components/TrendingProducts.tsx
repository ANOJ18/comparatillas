import React from 'react';

interface Product {
  id: string | number;
  name: string;
  brand: string;
  image_url?: string;
  listings?: any[];
}

interface TrendingProductsProps {
  products: Product[];
}

const TrendingProducts: React.FC<TrendingProductsProps> = ({ products }) => {
  if (products.length === 0) return null;

  return (
    <section className="trending" id="tendencia">
      <div className="container">
        <h2>En tendencia</h2>
        <div className="products-grid">
          {products.map((product) => {
            const minPrice = product.listings && product.listings.length > 0
              ? Math.min(...product.listings.map(l => l.price))
              : 0;
            const uniqueStores = product.listings ? new Set(product.listings.map(l => l.store_name)).size : 0;

            return (
              <div key={product.id} className="product-card">
                <img src={product.image_url || 'https://via.placeholder.com/200'} alt={product.name} />
                <div className="product-info">
                  <p className="brand">{product.brand}</p>
                  <h3>{product.name}</h3>
                  <p className="price">desde ${minPrice.toLocaleString('es-CL')}</p>
                  <p className="stores">{uniqueStores} tiendas</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrendingProducts;
