#!/bin/bash

# Setup script for Comparatillas
echo "🥾 Configurando Comparatillas..."

# Create data directory
mkdir -p ./backend/data

# Copy env file
if [ ! -f ./backend/.env ]; then
  cp ./backend/.env.example ./backend/.env
  echo "✓ Archivo .env creado"
fi

# Initialize database with mock data
echo "Inicializando base de datos..."
cd ./backend
npm run scrape
cd ..

echo ""
echo "✓ Setup completado"
echo ""
echo "Para iniciar el servidor en desarrollo:"
echo ""
echo "Terminal 1 (Backend):"
echo "  cd backend && npm run dev"
echo ""
echo "Terminal 2 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "Luego abre: http://localhost:3000"
