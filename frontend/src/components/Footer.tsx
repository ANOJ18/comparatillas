import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Comparatillas</h3>
            <p>Compara precios de zapatillas entre tiendas oficiales</p>
          </div>
          <div className="footer-section">
            <p>No somos tienda ni intermediarios. Todo comparamos precios públicos de tiendas oficiales para ayudarte a decidir.</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {currentYear} Comparatillas. Proyecto de validación MVP.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
