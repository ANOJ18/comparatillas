#!/bin/bash

# Script para iniciar Comparatillas con SerpAPI

set -e

cd /Users/jonathanleiva/Desktop/Comparatillas-proyecto

echo "=========================================="
echo "🚀 Iniciando Comparatillas + SerpAPI"
echo "=========================================="
echo ""

# Limpiar procesos anteriores
echo "Limpiando procesos anteriores..."
pkill -9 -f "ts-node\|npm run dev" 2>/dev/null || true
sleep 2

# Limpiar caché
echo "Limpiando caché..."
cd backend && rm -rf dist/ node_modules/.vite 2>/dev/null || true
cd ../frontend && rm -rf dist/ node_modules/.vite 2>/dev/null || true
cd ..

# Terminal 1: Backend
echo ""
echo "Iniciando Backend en puerto 8001..."
cd /Users/jonathanleiva/Desktop/Comparatillas-proyecto/backend
npm run dev &
BACKEND_PID=$!
echo "Backend PID: $BACKEND_PID"

# Esperar a que inicie
sleep 5

# Terminal 2: Frontend
echo ""
echo "Iniciando Frontend en puerto 3000..."
cd /Users/jonathanleiva/Desktop/Comparatillas-proyecto/frontend
npm run dev &
FRONTEND_PID=$!
echo "Frontend PID: $FRONTEND_PID"

sleep 3

echo ""
echo "=========================================="
echo "✅ SERVIDORES INICIADOS"
echo "=========================================="
echo ""
echo "🌐 Abre en tu navegador:"
echo "   http://localhost:3000"
echo ""
echo "API Backend: http://localhost:8001/api/search?q=adidas+samba"
echo ""
echo "Busca: 'Adidas Samba' o 'Nike Air Force 1'"
echo ""
echo "Para detener:"
echo "   Ctrl + C en esta terminal"
echo ""

# Mantener procesos vivos
wait
