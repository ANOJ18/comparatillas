import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <h1 className="logo">Comparatillas <span className="beta-badge">BETA</span></h1>
          <nav className="header-nav">
            <a href="#como-funciona">¿Cómo funciona?</a>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
