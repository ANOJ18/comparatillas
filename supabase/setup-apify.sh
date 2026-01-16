#!/bin/bash

# ============================================
# SETUP SCRIPT PARA APIFY + SUPABASE
# ============================================
# Este script configura las credenciales necesarias
# para que la Edge Function funcione con Apify

echo "🔧 Configuración de Apify + Supabase Edge Function"
echo ""

# 1. Obtener credenciales de Apify
echo "1️⃣  Obtén tus credenciales de Apify:"
echo "   📍 https://apify.com/account/integrations/api"
echo ""

read -p "Ingresa tu APIFY_TOKEN: " APIFY_TOKEN
read -p "Ingresa tu APIFY_ACTOR_ID: " APIFY_ACTOR_ID

if [ -z "$APIFY_TOKEN" ] || [ -z "$APIFY_ACTOR_ID" ]; then
  echo "❌ Credenciales incompletas"
  exit 1
fi

# 2. Obtener info del proyecto Supabase
echo ""
echo "2️⃣  Información del proyecto Supabase:"
read -p "Ingresa tu PROJECT_ID (en Settings → General): " PROJECT_ID
read -p "Ingresa tu PROJECT_URL (ej: https://xyz.supabase.co): " PROJECT_URL

if [ -z "$PROJECT_ID" ] || [ -z "$PROJECT_URL" ]; then
  echo "❌ Información de Supabase incompleta"
  exit 1
fi

# 3. Guardar en .env.local
cat > .env.apify <<EOF
# Apify Configuration
APIFY_TOKEN=$APIFY_TOKEN
APIFY_ACTOR_ID=$APIFY_ACTOR_ID

# Supabase Configuration
SUPABASE_PROJECT_ID=$PROJECT_ID
SUPABASE_PROJECT_URL=$PROJECT_URL
EOF

echo "✅ Configuración guardada en .env.apify"
echo ""

# 4. Deploy a Supabase
echo "3️⃣  Deployando Edge Function..."

# Verificar que Supabase CLI esté instalado
if ! command -v supabase &> /dev/null; then
  echo "❌ Supabase CLI no está instalado"
  echo "   Instala con: npm install -g supabase"
  exit 1
fi

# Login
supabase login

# Deploy
supabase functions deploy apify-search --project-id "$PROJECT_ID"

echo ""
echo "✅ Edge Function deployed!"
echo ""
echo "📍 Endpoint: $PROJECT_URL/functions/v1/apify-search"
echo ""
echo "4️⃣  Test la función:"
echo ""
echo "curl -X POST '$PROJECT_URL/functions/v1/apify-search' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -H 'Authorization: Bearer YOUR_ANON_KEY' \\"
echo "  -d '{\"query\": \"Nike Air Force 1\"}'"
