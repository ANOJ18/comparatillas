#!/bin/bash

# ============================================
# VALIDATION SCRIPT - APIFY IMPLEMENTATION
# ============================================
# Verifica que todos los archivos y componentes
# de la implementación Apify están en su lugar

set -e

echo "🔍 Validando implementación de Apify..."
echo ""

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter
PASSED=0
FAILED=0

# Función para verificar archivo
check_file() {
  local file=$1
  local description=$2
  
  if [ -f "$file" ]; then
    echo -e "${GREEN}✅${NC} $description"
    echo "   📄 $file"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $description"
    echo "   📄 $file (NO ENCONTRADO)"
    ((FAILED++))
  fi
}

# Función para verificar directorio
check_dir() {
  local dir=$1
  local description=$2
  
  if [ -d "$dir" ]; then
    echo -e "${GREEN}✅${NC} $description"
    echo "   📁 $dir"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $description"
    echo "   📁 $dir (NO ENCONTRADO)"
    ((FAILED++))
  fi
}

# Función para verificar contenido de archivo
check_content() {
  local file=$1
  local pattern=$2
  local description=$3
  
  if [ -f "$file" ] && grep -q "$pattern" "$file"; then
    echo -e "${GREEN}✅${NC} $description"
    ((PASSED++))
  else
    echo -e "${RED}❌${NC} $description"
    echo "   Archivo: $file"
    echo "   Patrón: $pattern"
    ((FAILED++))
  fi
}

echo "📋 VERIFICANDO ESTRUCTURA DE CARPETAS"
echo "======================================"
check_dir "supabase/functions/apify-search" "Carpeta Edge Function"
check_dir "supabase/functions/_shared" "Carpeta shared utilities"
check_dir "backend/src/utils" "Carpeta backend utils"
check_dir "frontend/src/services" "Carpeta frontend services"
echo ""

echo "📄 VERIFICANDO ARCHIVOS CLAVE"
echo "=================================="
check_file "supabase/functions/apify-search/index.ts" "Edge Function principal"
check_file "supabase/functions/apify-search/apify-search.test.ts" "Tests de Edge Function"
check_file "supabase/functions/_shared/cors.ts" "Utilidades CORS"
check_file "frontend/src/services/apifySearch.ts" "Cliente Apify para React"
check_file "backend/src/utils/apifySearch.ts" "Client library"
check_file "backend/src/utils/apifyResponseExamples.ts" "Ejemplos de respuesta"
check_file "supabase/config.json" "Configuración Supabase"
check_file ".env.example" "Variables de entorno"
echo ""

echo "📚 VERIFICANDO DOCUMENTACIÓN"
echo "=============================="
check_file "APIFY_README.md" "README principal"
check_file "APIFY_IMPLEMENTATION_SUMMARY.md" "Resumen ejecutivo"
check_file "APIFY_EDGE_FUNCTION_GUIDE.md" "Guía de setup"
check_file "APIFY_ARCHITECTURE.md" "Documentación arquitectura"
check_file "APIFY_FLOW_DIAGRAMS.md" "Diagramas de flujo"
check_file "FRONTEND_RENDERING_EXAMPLES.tsx" "Ejemplos React"
check_file "DEPLOY_CHECKLIST.md" "Checklist de deploy"
check_file "APIFY_DOCUMENTATION_INDEX.md" "Índice de documentación"
echo ""

echo "🔍 VERIFICANDO CONTENIDO CLAVE"
echo "================================"
check_content "supabase/functions/apify-search/index.ts" "validateAgainstTrendCatalog" "Validación de tendencias"
check_content "supabase/functions/apify-search/index.ts" "fetchDatasetItems" "Polling de dataset"
check_content "supabase/functions/apify-search/index.ts" "STORE_WHITELIST" "Whitelist de tiendas"
check_content "supabase/functions/apify-search/index.ts" "mapItemToResult" "Mapeo de items"
check_content "frontend/src/services/apifySearch.ts" "searchWithApify" "Función de búsqueda"
check_content "frontend/src/services/apifySearch.ts" "useApifySearch" "Hook React"
check_content "frontend/src/services/api.ts" "searchWithApify" "Integración en API"
echo ""

echo "✅ VERIFICANDO CONFIGURACIÓN"
echo "=============================="
check_content "supabase/config.json" "APIFY_TOKEN" "APIFY_TOKEN en config"
check_content "supabase/config.json" "APIFY_ACTOR_ID" "APIFY_ACTOR_ID en config"
check_content ".env.example" "APIFY_TOKEN" "APIFY_TOKEN en .env"
check_content ".env.example" "SUPABASE_URL" "SUPABASE_URL en .env"
echo ""

echo "📊 VERIFICANDO TESTS"
echo "====================="
check_content "supabase/functions/apify-search/apify-search.test.ts" "validateAgainstTrendCatalog" "Test de validación"
check_content "supabase/functions/apify-search/apify-search.test.ts" "mapItemToResult" "Test de mapeo"
check_content "supabase/functions/apify-search/apify-search.test.ts" "Deno.test" "Tests de Deno"
echo ""

echo "🔧 VERIFICANDO EJEMPLOS"
echo "========================"
check_content "backend/src/utils/apifyResponseExamples.ts" "EXAMPLE_SEARCH_SUCCESS" "Ejemplo éxito"
check_content "backend/src/utils/apifyResponseExamples.ts" "EXAMPLE_NO_TREND_MATCH" "Ejemplo sin trend"
check_content "backend/src/utils/apifyResponseExamples.ts" "EXAMPLE_PARTIAL_DATA" "Ejemplo datos parciales"
check_content "FRONTEND_RENDERING_EXAMPLES.tsx" "useApifySearch" "Ejemplo React"
echo ""

# Resumen
echo "======================================"
echo "📊 RESUMEN DE VALIDACIÓN"
echo "======================================"
echo -e "${GREEN}✅ Archivos correctos: $PASSED${NC}"
if [ $FAILED -gt 0 ]; then
  echo -e "${RED}❌ Archivos faltantes: $FAILED${NC}"
else
  echo -e "${GREEN}❌ Archivos faltantes: 0${NC}"
fi

echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
  echo -e "${GREEN}✅ IMPLEMENTACIÓN APIFY VALIDADA CORRECTAMENTE${NC}"
  echo -e "${GREEN}═══════════════════════════════════════════════════${NC}"
  echo ""
  echo "📚 Próximos pasos:"
  echo "  1. Leer: APIFY_README.md"
  echo "  2. Configurar credenciales en .env.local"
  echo "  3. Ejecutar: npm install -g supabase"
  echo "  4. Deploy: supabase functions deploy apify-search"
  echo "  5. Seguir: DEPLOY_CHECKLIST.md"
  echo ""
  exit 0
else
  echo -e "${RED}═══════════════════════════════════════════════════${NC}"
  echo -e "${RED}❌ FALTAN $FAILED ARCHIVOS O CONTENIDOS${NC}"
  echo -e "${RED}═══════════════════════════════════════════════════${NC}"
  echo ""
  exit 1
fi
