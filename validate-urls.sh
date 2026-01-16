#!/bin/bash

# Script para ejecutar validación de URLs
# Uso: ./validate-urls.sh o npm run test:urls

set -e

echo "🔍 Comparatillas - URL Validation Test Suite"
echo "=============================================="
echo ""

cd backend

# Verificar si ts-node está instalado
if ! command -v npx ts-node &> /dev/null; then
    echo "Installing ts-node..."
    npm install ts-node --save-dev
fi

echo "Running URL validation tests..."
echo ""

# Ejecutar los tests
npx ts-node src/utils/urlValidator.test.ts

echo ""
echo "✓ Tests completed!"
echo ""
echo "Para ejecutar un validador interactivo, usa:"
echo "  npx ts-node -e \"import('./src/utils/urlValidator').then(m => m.getValidator().validate('https://example.com').then(r => console.log(r)))\""
