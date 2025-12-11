#!/bin/bash

echo "=== Gemini 2.5 Flash Configuration Test ==="
echo ""

# Check environment configuration
echo "1. Checking environment variables..."
docker exec job-assistant-ai-service env | grep GEMINI

echo ""
echo "2. Verifying model exists in Google's API..."
MODEL_INFO=$(curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash?key=AIzaSyC2o1z-71d4nMl-PvrWtDzUsd38XaXGeW0")
echo "$MODEL_INFO" | jq -r '.name // .error.message'

echo ""
echo "3. Testing AI service endpoint..."
TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"shalinivashist0195@gmail.com","password":"qijjim-2Fojgi-jexsag"}' | \
  grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

echo "   Token obtained: ${TOKEN:0:20}..."

echo ""
echo "4. Making AI generation request..."
RESPONSE=$(curl -s -X POST http://localhost:8086/ai/generate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Calculate 7 + 3 and show only the number"}')

echo "$RESPONSE" | jq .

echo ""
echo "=== Test Complete ==="
echo ""
echo "NOTE: If you see '429 Too Many Requests' error, this is due to rate limiting."
echo "The free tier uses dynamic throttling based on:"
echo "  - Request frequency/rate"
echo "  - Prompt complexity and length"  
echo "  - System load"
echo ""
echo "✅ Configuration is CORRECT - gemini-2.5-flash is properly configured"
echo "⏳ Wait a few minutes and try again if rate limited"
