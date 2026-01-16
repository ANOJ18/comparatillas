import React, { useState, useEffect } from 'react';
import { searchProducts } from './services/api';
import { SearchResults } from './components/SearchResults';
import './styles/global.css';
import Header from './components/Header';
import DemoBanner from './components/DemoBanner';
import Hero from './components/Hero';
import TrendingProducts from './components/TrendingProducts';
import HowItWorks from './components/HowItWorks';
import Footer from './components/Footer';

interface SearchResponse {
  query: string;
  results: any[];
  empty_state: {
    show: boolean;
    message: string;
  };
  validationSummary?: {
    total: number;
    valid: number;
    invalid: number;
  };
  // Nueva UI
  main_product?: {
    title: string;
    image_url: string;
  };
  offers?: any[];
  total_offers?: number;
  price_range?: {
    min: number;
    max: number;
    min_formatted: string;
    max_formatted: string;
  };
}

interface Product {
  id: string;
  name: string;
  brand: string;
  minPrice: number;
  image: string;
  storeCount: number;
}

function App() {
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');

  // Cargar productos en tendencia al inicio
  useEffect(() => {
    loadTrendingProducts();
  }, []);

  const loadTrendingProducts = async () => {
    try {
      const results = await searchProducts('Adidas');
      if (results && results.results) {
        // Convertir SearchResult a Product format para trending
        const products = results.results.slice(0, 8).map((result: any, idx: number) => ({
          id: `trending-${idx}`,
          name: result.product_title || 'Producto',
          brand: 'Adidas',
          minPrice: result.price_clp || 0,
          image: result.image_url || '',
          storeCount: 1,
        }));
        setTrendingProducts(products);
      }
    } catch (err) {
      console.log('No trending products available');
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setError('Por favor ingresa un término de búsqueda');
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    setCurrentQuery(query);

    try {
      const response = await searchProducts(query);
      if (response) {
        setSearchResponse(response);
      } else {
        setError('Error en la búsqueda');
        setSearchResponse(null);
      }
    } catch (err: any) {
      setError('Error al buscar productos. Intenta de nuevo.');
      setSearchResponse(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <DemoBanner />
      <Header />
      <Hero onSearch={handleSearch} />

      {hasSearched && (
        <section className="results-section">
          <div className="container">
            {isLoading && <div className="loading-spinner">Buscando y verificando enlaces...</div>}

            {error && <div className="error-message">{error}</div>}

            {searchResponse && !isLoading && (
              <SearchResults
                results={searchResponse.results}
                empty_state={searchResponse.empty_state}
                query={currentQuery}
                validationSummary={searchResponse.validationSummary}
                // Nueva UI
                main_product={searchResponse.main_product}
                offers={searchResponse.offers}
                total_offers={searchResponse.total_offers}
                price_range={searchResponse.price_range}
              />
            )}
          </div>
        </section>
      )}

      {!hasSearched && (
        <>
          <TrendingProducts products={trendingProducts} />
          <HowItWorks />
        </>
      )}

      <Footer />
    </div>
  );
}

export default App;
