#!/bin/bash

# Email Service Endpoint Testing
source .test-credentials

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}=== Email Service - Endpoint Testing ===${NC}\n"

# Login
echo -e "${YELLOW}1. Logging in...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
USER_ID=$(echo $LOGIN_RESPONSE | jq -r '.data.user.id')

if [ "$TOKEN" = "null" ]; then
  echo -e "${RED}❌ Login failed${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Login successful (User ID: $USER_ID)${NC}\n"

# OAuth Status
echo -e "${YELLOW}2. GET /api/v1/email/oauth2/status${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/oauth2/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# OAuth Authorize URL
echo -e "${YELLOW}3. GET /api/v1/email/oauth2/authorize${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/oauth2/authorize" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Get Email Accounts
echo -e "${YELLOW}4. GET /api/v1/email/accounts${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/accounts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Email Service Health
echo -e "${YELLOW}5. GET /api/v1/email/health${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/health" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Get All Emails
echo -e "${YELLOW}6. GET /api/v1/email (paginated)${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email?page=0&size=20" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Get Job-Related Emails
echo -e "${YELLOW}7. GET /api/v1/email/job-emails${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/job-emails" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Get Emails by Category
echo -e "${YELLOW}8. GET /api/v1/email/category/INTERVIEW${NC}"
curl -s -X GET "http://localhost:8082/api/v1/email/category/INTERVIEW" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Trigger Global Sync
echo -e "${YELLOW}9. POST /api/v1/email/sync${NC}"
curl -s -X POST "http://localhost:8082/api/v1/email/sync" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq '.'
echo ""

# Actuator Health
echo -e "${YELLOW}10. GET /actuator/health${NC}"
curl -s -X GET "http://localhost:8082/actuator/health" | jq '.'
echo ""

echo -e "${GREEN}✅ All endpoint tests completed${NC}"
