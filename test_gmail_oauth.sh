#!/bin/bash

# Test Gmail OAuth Integration
# Uses credentials from .test-credentials

# Load test credentials
source .test-credentials

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${YELLOW}=== Testing Gmail OAuth Integration ===${NC}\n"

# Step 1: Login to get JWT token
echo -e "${YELLOW}1. Logging in...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
USER_ID=$(echo $LOGIN_RESPONSE | jq -r '.data.user.id')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Login failed${NC}"
  echo $LOGIN_RESPONSE | jq
  exit 1
fi

echo -e "${GREEN}✅ Login successful${NC}"
echo "User ID: $USER_ID"
echo "Token: ${TOKEN:0:30}...\n"

# Step 2: Check current OAuth connection status
echo -e "${YELLOW}2. Checking current OAuth connection status...${NC}"
STATUS_RESPONSE=$(curl -s -X GET "http://localhost:8080/api/v1/email/oauth2/status?userId=$USER_ID" \
  -H "Authorization: Bearer $TOKEN")

echo $STATUS_RESPONSE | jq
echo ""

# Step 3: Get OAuth authorization URL
echo -e "${YELLOW}3. Getting Google OAuth authorization URL...${NC}"
AUTH_URL_RESPONSE=$(curl -s -X GET "http://localhost:8080/api/v1/email/oauth2/authorize?userId=$USER_ID" \
  -H "Authorization: Bearer $TOKEN")

AUTH_URL=$(echo $AUTH_URL_RESPONSE | jq -r '.data.authUrl')
STATE=$(echo $AUTH_URL_RESPONSE | jq -r '.data.state')

if [ "$AUTH_URL" = "null" ] || [ -z "$AUTH_URL" ]; then
  echo -e "${RED}❌ Failed to get authorization URL${NC}"
  echo $AUTH_URL_RESPONSE | jq
  exit 1
fi

echo -e "${GREEN}✅ Authorization URL generated${NC}"
echo "State token: $STATE"
echo ""
echo -e "${BLUE}Please open this URL in your browser:${NC}"
echo -e "${BLUE}$AUTH_URL${NC}"
echo ""
echo -e "${YELLOW}After granting permissions, you'll be redirected to a URL containing the authorization code.${NC}"
echo -e "${YELLOW}The redirect URL will look like:${NC}"
echo -e "${BLUE}http://localhost:8082/api/v1/email/oauth2/callback?code=XXXXXXX&state=$STATE${NC}"
echo ""
echo -e "${YELLOW}Copy the authorization code from the URL and paste it below:${NC}"
read -p "Authorization code: " AUTH_CODE

if [ -z "$AUTH_CODE" ]; then
  echo -e "${RED}❌ No authorization code provided${NC}"
  exit 1
fi

# Step 4: Exchange authorization code for tokens
echo -e "\n${YELLOW}4. Exchanging authorization code for access tokens...${NC}"
CALLBACK_RESPONSE=$(curl -s -X POST http://localhost:8080/api/v1/email/oauth2/callback \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"code\": \"$AUTH_CODE\", \"state\": \"$STATE\"}")

echo $CALLBACK_RESPONSE | jq
echo ""

CONNECTED=$(echo $CALLBACK_RESPONSE | jq -r '.data.connected')

if [ "$CONNECTED" = "true" ]; then
  echo -e "${GREEN}✅ Gmail OAuth connection successful!${NC}"
else
  echo -e "${RED}❌ OAuth connection failed${NC}"
  exit 1
fi

# Step 5: Verify connection status
echo -e "${YELLOW}5. Verifying connection status...${NC}"
VERIFY_RESPONSE=$(curl -s -X GET "http://localhost:8080/api/v1/email/oauth2/status?userId=$USER_ID" \
  -H "Authorization: Bearer $TOKEN")

echo $VERIFY_RESPONSE | jq
echo ""

# Step 6: Check database
echo -e "${YELLOW}6. Checking database for stored tokens...${NC}"
docker exec job-assistant-postgres psql -U jobassistant -d job_assistant \
  -c "SELECT id, user_id, email_address, token_type, expires_at, connected_at, is_active FROM gmail_tokens WHERE user_id = $USER_ID;"

echo ""
echo -e "${GREEN}=== Gmail OAuth Testing Complete ===${NC}"
echo ""
echo -e "${YELLOW}Optional: To disconnect Gmail account, run:${NC}"
echo -e "${BLUE}curl -X DELETE \"http://localhost:8080/api/v1/email/oauth2/disconnect?userId=$USER_ID\" \\${NC}"
echo -e "${BLUE}  -H \"Authorization: Bearer \$TOKEN\"${NC}"
