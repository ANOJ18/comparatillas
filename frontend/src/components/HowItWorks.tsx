import React from 'react';

const HowItWorks: React.FC = () => {
  return (
    <section className="how-it-works">
      <div className="container">
        <h2>¿Cómo funciona?</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Busca tu modelo</h3>
            <p>Escribe el nombre de las zapatillas que quieres comprar. Puedes incluir la talla.</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Compara opciones</h3>
            <p>Ve precios, disponibilidad de tallas y tiendas donde está el modelo.</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Ve a la tienda</h3>
            <p>Haz clic para ir directamente a la tienda oficial donde quieras comprar.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
