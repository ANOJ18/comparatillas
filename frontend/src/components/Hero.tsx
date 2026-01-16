import React, { useState } from 'react';

interface HeroProps {
  onSearch: (query: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <section className="hero">
      <div className="container">
        <div className="hero-inner">
          <div className="hero-left">
            <h2 className="hero-title">Compara precios de zapatillas</h2>
            <p className="hero-subtitle">Encuentra el mejor precio para el modelo que ya quieres comprar. Sin intermediarios.</p>

            <form className="hero-search" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Buscar modelo (ej. Adidas Samba OG talla 42)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="hero-input"
              />
              <button type="submit" className="btn-search">Buscar</button>
            </form>

            <p className="hero-hint">Escribe el modelo que buscas. Puedes incluir la talla.</p>
          </div>
          <div className="hero-right">
            <img src="https://via.placeholder.com/300x400" alt="Zapatillas" className="hero-image" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
