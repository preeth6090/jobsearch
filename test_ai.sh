#!/bin/bash

# Test AI Service with Gemini
# Uses credentials from .test-credentials

# Load test credentials
source .test-credentials

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Testing AI Service ===${NC}\n"

# Step 1: Login
echo -e "${YELLOW}1. Logging in...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Login failed${NC}"
  echo $LOGIN_RESPONSE | jq
  exit 1
fi

echo -e "${GREEN}✅ Login successful${NC}"
echo "Token: ${TOKEN:0:30}...\n"

# Step 2: Test Health Endpoint
echo -e "${YELLOW}2. Testing health endpoint...${NC}"
HEALTH=$(curl -s http://localhost:8086/ai/health)
echo $HEALTH | jq
echo ""

# Step 3: Test AI Generate Endpoint (via Gateway)
echo -e "${YELLOW}3. Testing AI generate endpoint (via Gateway /ai/generate)...${NC}"
AI_RESPONSE=$(curl -s -X POST http://localhost:8080/ai/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"prompt": "What is Spring Boot? Answer in one sentence."}')

echo $AI_RESPONSE | jq
echo ""

# Step 4: Test AI Generate Endpoint (direct)
echo -e "${YELLOW}4. Testing AI generate endpoint (direct port 8086)...${NC}"
AI_DIRECT=$(curl -s -X POST http://localhost:8086/ai/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"prompt": "What is Java? Answer in one sentence."}')

echo $AI_DIRECT | jq
echo ""

# Step 5: Check AI service logs for errors
echo -e "${YELLOW}5. Checking AI service logs for errors...${NC}"
docker logs job-assistant-ai-service --tail 50 2>&1 | grep -E "(ERROR|Exception)" | tail -10

echo -e "\n${YELLOW}=== Test Complete ===${NC}"
