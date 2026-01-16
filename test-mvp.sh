#!/bin/bash

# Test MVP Implementation
# Usage: ./test-mvp.sh "Nike Air Max 90"

set -e

API_URL="http://localhost:8000/api"
QUERY="${1:-Nike Air Max 90}"

echo "🧪 Testing MVP Implementation"
echo "================================"
echo ""

# Check if backend is running
echo "📡 Checking backend health..."
if ! curl -s "$API_URL/health" > /dev/null; then
    echo "❌ Backend not running on $API_URL"
    echo "   Start with: cd backend && npm run dev"
    exit 1
fi
echo "✅ Backend is running"
echo ""

# Test search
echo "🔍 Searching for: '$QUERY'"
echo ""

RESPONSE=$(curl -s "$API_URL/search?q=$(echo $QUERY | sed 's/ /+/g')")

# Pretty print JSON
echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"

echo ""
echo "================================"

# Extract and display summary
RESULTS_COUNT=$(echo "$RESPONSE" | jq '.results | length' 2>/dev/null || echo "0")
EMPTY=$(echo "$RESPONSE" | jq '.empty_state.show' 2>/dev/null || echo "true")
TOTAL=$(echo "$RESPONSE" | jq '.validationSummary.total' 2>/dev/null || echo "0")
VALID=$(echo "$RESPONSE" | jq '.validationSummary.valid' 2>/dev/null || echo "0")
INVALID=$(echo "$RESPONSE" | jq '.validationSummary.invalid' 2>/dev/null || echo "0")

echo ""
echo "📊 Summary:"
echo "   Results shown: $RESULTS_COUNT"
echo "   Total validated: $TOTAL"
echo "   Valid (with images): $VALID"
echo "   Invalid: $INVALID"
echo ""

if [ "$EMPTY" = "true" ]; then
    echo "⚠️  Empty result set"
    MESSAGE=$(echo "$RESPONSE" | jq -r '.empty_state.message' 2>/dev/null)
    echo "   Message: $MESSAGE"
else
    echo "✅ Found $RESULTS_COUNT valid results!"
    echo ""
    echo "First result:"
    echo "$RESPONSE" | jq '.results[0]' 2>/dev/null || true
fi

echo ""
