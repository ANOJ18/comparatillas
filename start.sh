#!/bin/bash

# Comparatillas - Script de Inicio Rápido
# Este script lanza el frontend y backend automáticamente

echo "🥾 Iniciando Comparatillas..."
echo ""

# Verificar si tenemos node_modules
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Instalando dependencias del backend..."
    cd backend
    npm install > /dev/null 2>&1
    cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Instalando dependencias del frontend..."
    cd frontend
    npm install > /dev/null 2>&1
    cd ..
fi

echo "✓ Dependencias listas"
echo ""

# Crear carpeta de datos si no existe
mkdir -p backend/data

# Iniciar backend
echo "🚀 Iniciando Backend (puerto 5000)..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

sleep 2

# Iniciar frontend
echo "🚀 Iniciando Frontend (puerto 3000)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "═══════════════════════════════════════"
echo "✅ Comparatillas está corriendo!"
echo "═══════════════════════════════════════"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:5000"
echo "📚 Docs:     Ver RESUMEN_PROYECTO.md"
echo ""
echo "Presiona Ctrl+C para detener"
echo "═══════════════════════════════════════"
echo ""

# Esperar a que terminen los procesos
wait
