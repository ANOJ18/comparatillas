import React from 'react';

interface LoadingProps {
  visible: boolean;
}

export const LoadingSpinner: React.FC<LoadingProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2rem',
      gap: '1rem'
    }}>
      <div className="loading"></div>
      <span>Buscando zapatillas...</span>
    </div>
  );
};

interface ErrorProps {
  message: string | null;
}

export const ErrorMessage: React.FC<ErrorProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div style={{ maxWidth: '600px', margin: '1rem auto 0' }}>
      <div className="error-message">
        ⚠️ {message}
      </div>
    </div>
  );
};
