import React, { useState } from 'react';
import { searchProducts } from '../services/api';
import '../styles/search.css';

interface SearchProps {
  onSearch: (results: any) => void;
  onLoading: (loading: boolean) => void;
  onError: (error: string | null) => void;
}

export const SearchBar: React.FC<SearchProps> = ({ onSearch, onLoading, onError }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim()) {
      onError('Por favor ingresa un término de búsqueda');
      return;
    }

    onLoading(true);
    onError(null);

    try {
      const results = await searchProducts(query);
      onSearch(results);
    } catch (error: any) {
      onError('Error al buscar productos. Intenta de nuevo.');
      console.error('Search error:', error);
    } finally {
      onLoading(false);
    }
  };

  return (
    <div className="search-container">
      <div className="container">
        <form className="search-form" onSubmit={handleSubmit}>
          <h1>🥾 Comparatillas</h1>
          <p>Encuentra donde comprar zapatillas al mejor precio</p>

          <div className="search-input-group">
            <input
              type="search"
              placeholder="Busca un modelo (ej: Nike Air Max 90, Adidas Stan Smith...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={false}
            />
            <button type="submit" className="btn btn-primary">
              Buscar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
