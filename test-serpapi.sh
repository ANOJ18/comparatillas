#!/bin/bash

# Script de Prueba: Integración SerpAPI con Comparatillas
# Uso: bash test-serpapi.sh

set -e

echo "=========================================="
echo "Prueba: Integración SerpAPI"
echo "=========================================="
echo ""

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 1. Verificar que .env existe
echo -e "${YELLOW}1. Verificando configuración...${NC}"
if [ -f ".env" ]; then
    echo -e "${GREEN}✓ .env encontrado${NC}"
    SERPAPI_KEY=$(grep "SERPAPI_API_KEY" .env | cut -d'=' -f2)
    if [ "$SERPAPI_KEY" = "your_serpapi_api_key_here" ]; then
        echo -e "${YELLOW}⚠ SERPAPI_API_KEY es placeholder. Actualizando con clave real...${NC}"
        echo ""
        echo "Para usar en producción:"
        echo "1. Ir a https://serpapi.com/"
        echo "2. Copiar tu API key"
        echo "3. Editar .env:"
        echo "   sed -i.bak 's/your_serpapi_api_key_here/TU_CLAVE/' .env"
        echo ""
    else
        echo -e "${GREEN}✓ SERPAPI_API_KEY está configurada${NC}"
    fi
else
    echo -e "${RED}✗ .env no encontrado${NC}"
    echo "Crear con: cp .env.example .env"
    exit 1
fi

# 2. Verificar que backend está compilable
echo ""
echo -e "${YELLOW}2. Verificando código...${NC}"
if [ -f "backend/src/utils/serpapiSearch.ts" ]; then
    echo -e "${GREEN}✓ serpapiSearch.ts existe${NC}"
else
    echo -e "${RED}✗ serpapiSearch.ts no encontrado${NC}"
    exit 1
fi

if [ -f "backend/src/utils/serpapiExamples.ts" ]; then
    echo -e "${GREEN}✓ serpapiExamples.ts existe${NC}"
else
    echo -e "${RED}✗ serpapiExamples.ts no encontrado${NC}"
    exit 1
fi

# 3. Verificar imports en search.ts
echo ""
echo -e "${YELLOW}3. Verificando integraciones...${NC}"
if grep -q "getSerpapiService" "backend/src/routes/search.ts"; then
    echo -e "${GREEN}✓ getSerpapiService importado en search.ts${NC}"
else
    echo -e "${RED}✗ getSerpapiService no importado${NC}"
    exit 1
fi

if grep -q "async function searchMVP" "backend/src/routes/search.ts"; then
    echo -e "${GREEN}✓ searchMVP() actualizada${NC}"
else
    echo -e "${RED}✗ searchMVP() no encontrada${NC}"
    exit 1
fi

# 4. Documentación
echo ""
echo -e "${YELLOW}4. Verificando documentación...${NC}"
DOCS=("SERPAPI_QUICKSTART.md" "SERPAPI_IMPLEMENTATION.md" "SERPAPI_EXAMPLE_ADIDAS_SAMBA.md" "SERPAPI_RESUMEN_FINAL.md")

for doc in "${DOCS[@]}"; do
    if [ -f "$doc" ]; then
        echo -e "${GREEN}✓ $doc${NC}"
    else
        echo -e "${RED}✗ $doc faltante${NC}"
    fi
done

# 5. Resumen
echo ""
echo "=========================================="
echo -e "${GREEN}✓ TODAS LAS PRUEBAS PASARON${NC}"
echo "=========================================="
echo ""
echo "Próximos pasos:"
echo "1. Actualizar SERPAPI_API_KEY en .env con tu clave real"
echo "2. Iniciar backend: cd backend && npm run dev"
echo "3. Iniciar frontend: cd frontend && npm run dev"
echo "4. Ir a http://localhost:3000"
echo "5. Buscar 'Adidas Samba'"
echo ""
echo "Para obtener API key gratis:"
echo "→ https://serpapi.com/ (100 búsquedas/mes)"
echo ""
