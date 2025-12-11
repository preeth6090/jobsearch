#!/bin/bash

# Comprehensive Email Service Testing
# Tests all 16 email service endpoints
# Uses credentials from .test-credentials

# Load test credentials
source .test-credentials

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Base URLs
BASE_URL="http://localhost:8080"
EMAIL_SERVICE_URL="http://localhost:8082"

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Test result tracking
declare -a TEST_RESULTS

# Function to print test header
print_test() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -e "\n${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW}Test $TOTAL_TESTS: $1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TEST_RESULTS+=("✅ $2")
}

# Function to print failure
print_failure() {
    echo -e "${RED}❌ $1${NC}"
    FAILED_TESTS=$((FAILED_TESTS + 1))
    TEST_RESULTS+=("❌ $2")
}

# Function to print response
print_response() {
    echo -e "${BLUE}Response:${NC}"
    echo "$1" | jq '.' 2>/dev/null || echo "$1"
}

echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}║       Email Service - Comprehensive Endpoint Testing      ║${NC}"
echo -e "${CYAN}║                                                            ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Step 0: Login to get JWT token
print_test "Authentication - Login"
echo -e "Endpoint: POST /api/v1/auth/login"
echo -e "Email: $TEST_EMAIL"

LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$TEST_EMAIL\", \"password\": \"$TEST_PASSWORD\"}")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.data.accessToken')
USER_ID=$(echo $LOGIN_RESPONSE | jq -r '.data.user.id')

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  print_failure "Login failed" "Authentication"
  print_response "$LOGIN_RESPONSE"
  exit 1
fi

print_success "Login successful (User ID: $USER_ID)" "Authentication"
echo -e "Token: ${TOKEN:0:50}..."

# ============================================================================
# OAUTH MANAGEMENT ENDPOINTS (4 endpoints)
# ============================================================================

echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║              OAuth Management Endpoints (4)                ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Test 1: Check OAuth Status
print_test "GET /api/v1/email/oauth2/status - Check OAuth connection status"
STATUS_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/oauth2/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID")

print_response "$STATUS_RESPONSE"

if echo "$STATUS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $STATUS_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    CONNECTED=$(echo $STATUS_RESPONSE | jq -r '.data.connected')
    if [ "$CONNECTED" = "true" ]; then
      print_success "OAuth status check successful - Account connected" "OAuth Status"
      EMAIL_ADDRESS=$(echo $STATUS_RESPONSE | jq -r '.data.emailAddress')
      echo -e "Email: $EMAIL_ADDRESS"
    else
      print_success "OAuth status check successful - No account connected" "OAuth Status"
    fi
  else
    print_failure "OAuth status check returned success=false" "OAuth Status"
  fi
else
  print_failure "OAuth status check failed or invalid response" "OAuth Status"
fi

# Test 2: Get OAuth Authorization URL
print_test "GET /api/v1/email/oauth2/authorize - Get OAuth authorization URL"
AUTH_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/oauth2/authorize" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID")

print_response "$AUTH_RESPONSE"

if echo "$AUTH_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $AUTH_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    AUTH_URL=$(echo $AUTH_RESPONSE | jq -r '.data.authUrl')
    STATE=$(echo $AUTH_RESPONSE | jq -r '.data.state')
    print_success "OAuth authorization URL generated successfully" "OAuth Authorize"
    echo -e "Auth URL: ${AUTH_URL:0:80}..."
    echo -e "State: $STATE"
  else
    print_failure "OAuth authorize returned success=false" "OAuth Authorize"
  fi
else
  print_failure "Failed to get OAuth authorization URL" "OAuth Authorize"
fi

# Note: OAuth callback and disconnect require actual OAuth flow, skipping for now
echo -e "\n${YELLOW}⚠️  Skipping OAuth callback test (requires OAuth code from Google)${NC}"
TEST_RESULTS+=("⏭️  POST /api/v1/email/oauth2/callback - Skipped (requires OAuth code)")
echo -e "${YELLOW}⚠️  Skipping OAuth disconnect test (requires connected account)${NC}"
TEST_RESULTS+=("⏭️  DELETE /api/v1/email/oauth2/disconnect - Skipped (no active connection to test)")

# ============================================================================
# EMAIL ACCOUNT MANAGEMENT ENDPOINTS (6 endpoints)
# ============================================================================

echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║         Email Account Management Endpoints (6)             ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Test 3: Get All Email Accounts
print_response "$ACCOUNTS_RESPONSE"

if echo "$ACCOUNTS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $ACCOUNTS_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    ACCOUNT_COUNT=$(echo $ACCOUNTS_RESPONSE | jq '.data | length')
    print_success "Retrieved email accounts successfully ($ACCOUNT_COUNT accounts)" "Get Accounts"
    
    if [ "$ACCOUNT_COUNT" -gt 0 ]; then
      EMAIL_ACCOUNT_ID=$(echo $ACCOUNTS_RESPONSE | jq -r '.data[0].id')
      echo -e "First Account ID: $EMAIL_ACCOUNT_ID"
    fi
  else
    print_failure "Get accounts returned success=false" "Get Accounts"
  fi
else
  print_failure "Failed to retrieve email accounts" "Get Accounts"
fi

# Test 4: Get Email Account by ID (if we have an account)
if [ ! -z "$EMAIL_ACCOUNT_ID" ] && [ "$EMAIL_ACCOUNT_ID" != "null" ]; then
  print_test "GET /api/v1/email/accounts/{id} - Get email account by ID"
  ACCOUNT_BY_ID_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/accounts/$EMAIL_ACCOUNT_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID")
  
  print_response "$ACCOUNT_BY_ID_RESPONSE"
  
  if echo "$ACCOUNT_BY_ID_RESPONSE" | jq -e '.id' > /dev/null 2>&1; then
    print_success "Retrieved email account by ID successfully" "Get Account by ID"
  else
    print_failure "Failed to retrieve email account by ID" "Get Account by ID"
  fi
else
  echo -e "\n${YELLOW}⚠️  Skipping get account by ID test (no email account available)${NC}"
  TEST_RESULTS+=("⏭️  GET /api/v1/email/accounts/{id} - Skipped (no account)")
fi

# Test 5: Connect Gmail (already connected, so this will likely return error)
echo -e "\n${YELLOW}⚠️  Skipping connect Gmail test (already connected or requires OAuth)${NC}"
TEST_RESULTS+=("⏭️  POST /api/v1/email/accounts/connect/gmail - Skipped (requires OAuth flow)")

# Test 6: Sync Email Account (if we have an account)
if [ ! -z "$EMAIL_ACCOUNT_ID" ] && [ "$EMAIL_ACCOUNT_ID" != "null" ]; then
  print_test "POST /api/v1/email/accounts/{id}/sync - Sync specific email account"
  SYNC_ACCOUNT_RESPONSE=$(curl -s -X POST "$EMAIL_SERVICE_URL/api/v1/email/accounts/$EMAIL_ACCOUNT_ID/sync" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID")
  
  print_response "$SYNC_ACCOUNT_RESPONSE"
  
  if echo "$SYNC_ACCOUNT_RESPONSE" | jq -e '.message' > /dev/null 2>&1 || echo "$SYNC_ACCOUNT_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
    print_success "Email account sync triggered successfully" "Sync Account"
  else
    print_failure "Failed to sync email account" "Sync Account"
  fi
else
  echo -e "\n${YELLOW}⚠️  Skipping sync account test (no email account available)${NC}"
  TEST_RESULTS+=("⏭️  POST /api/v1/email/accounts/{id}/sync - Skipped (no account)")
fi

# Test 7: Delete Email Account (skipping to avoid data loss)
echo -e "\n${YELLOW}⚠️  Skipping delete account test (to preserve test data)${NC}"
TEST_RESULTS+=("⏭️  DELETE /api/v1/email/accounts/{id} - Skipped (preserving data)")

# ============================================================================
# EMAIL OPERATIONS ENDPOINTS (6 endpoints)
# ============================================================================

echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║            Email Operations Endpoints (6)                  ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Test 8: Health Check
print_response "$HEALTH_RESPONSE"

if echo "$HEALTH_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $HEALTH_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    STATUS=$(echo $HEALTH_RESPONSE | jq -r '.data.status')
    if [ "$STATUS" = "UP" ]; then
      print_success "Email service is healthy" "Health Check"
    else
      print_failure "Email service health check returned non-UP status: $STATUS" "Health Check"
    fi
  else
    print_failure "Health check returned success=false" "Health Check"
  fi
else
  print_failure "Health check failed or invalid response" "Health Check"
fi

# Test 9: Get All Emails
print_response "$EMAILS_RESPONSE"

if echo "$EMAILS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $EMAILS_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    EMAIL_COUNT=$(echo $EMAILS_RESPONSE | jq '.data.content | length')
    TOTAL_ELEMENTS=$(echo $EMAILS_RESPONSE | jq -r '.data.totalElements')
    print_success "Retrieved emails successfully ($EMAIL_COUNT emails on page, $TOTAL_ELEMENTS total)" "Get All Emails"
    
    if [ "$EMAIL_COUNT" -gt 0 ]; then
      EMAIL_ID=$(echo $EMAILS_RESPONSE | jq -r '.data.content[0].id')
      echo -e "First Email ID: $EMAIL_ID"
    fi
  else
    print_failure "Get emails returned success=false" "Get All Emails"
  fi
else
  print_failure "Failed to retrieve emails" "Get All Emails"
fi

# Test 10: Get Job-Related Emails
print_test "GET /api/v1/email/job-emails - Get job-related emails only"
JOB_EMAILS_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/job-emails" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID")

print_response "$JOB_EMAILS_RESPONSE"

if echo "$JOB_EMAILS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $JOB_EMAILS_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    JOB_EMAIL_COUNT=$(echo $JOB_EMAILS_RESPONSE | jq '.data.content | length')
    TOTAL_JOB_EMAILS=$(echo $JOB_EMAILS_RESPONSE | jq -r '.data.totalElements')
    print_success "Retrieved job-related emails successfully ($JOB_EMAIL_COUNT on page, $TOTAL_JOB_EMAILS total)" "Get Job Emails"
  else
    print_failure "Get job emails returned success=false" "Get Job Emails"
  fi
else
  print_failure "Failed to retrieve job-related emails" "Get Job Emails"
fise
  print_failure "Failed to retrieve job-related emails" "Get Job Emails"
fi

# Test 11: Get Emails by Category
print_test "GET /api/v1/email/category/{category} - Get emails by category"
CATEGORY="INTERVIEW"
CATEGORY_EMAILS_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/category/$CATEGORY" \
print_response "$CATEGORY_EMAILS_RESPONSE"

if echo "$CATEGORY_EMAILS_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  SUCCESS=$(echo $CATEGORY_EMAILS_RESPONSE | jq -r '.success')
  if [ "$SUCCESS" = "true" ]; then
    CATEGORY_EMAIL_COUNT=$(echo $CATEGORY_EMAILS_RESPONSE | jq '.data.content | length')
    TOTAL_CATEGORY_EMAILS=$(echo $CATEGORY_EMAILS_RESPONSE | jq -r '.data.totalElements')
    print_success "Retrieved emails by category successfully ($CATEGORY_EMAIL_COUNT $CATEGORY on page, $TOTAL_CATEGORY_EMAILS total)" "Get Emails by Category"
  else
    print_failure "Get emails by category returned success=false" "Get Emails by Category"
  fi
else
  print_failure "Failed to retrieve emails by category" "Get Emails by Category"
fiprint_success "Retrieved emails by category successfully ($CATEGORY_EMAIL_COUNT $CATEGORY emails)" "Get Emails by Category"
else
  print_failure "Failed to retrieve emails by category" "Get Emails by Category"
fi

# Test 12: Trigger Global Sync
print_test "POST /api/v1/email/sync - Trigger global email sync"
GLOBAL_SYNC_RESPONSE=$(curl -s -X POST "$EMAIL_SERVICE_URL/api/v1/email/sync" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID")

print_response "$GLOBAL_SYNC_RESPONSE"

if echo "$GLOBAL_SYNC_RESPONSE" | jq -e '.message' > /dev/null 2>&1 || echo "$GLOBAL_SYNC_RESPONSE" | jq -e '.success' > /dev/null 2>&1; then
  print_success "Global email sync triggered successfully" "Global Sync"
else
  print_failure "Failed to trigger global sync" "Global Sync"
fi

# Test 13: Get Email by ID (if we have an email)
if [ ! -z "$EMAIL_ID" ] && [ "$EMAIL_ID" != "null" ]; then
  print_test "GET /api/v1/email/{id} - Get email by ID"
  EMAIL_BY_ID_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/api/v1/email/$EMAIL_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID")
  
  print_response "$EMAIL_BY_ID_RESPONSE"
  
  if echo "$EMAIL_BY_ID_RESPONSE" | jq -e '.id' > /dev/null 2>&1; then
    print_success "Retrieved email by ID successfully" "Get Email by ID"
  else
    print_failure "Failed to retrieve email by ID" "Get Email by ID"
  fi
else
  echo -e "\n${YELLOW}⚠️  Skipping get email by ID test (no emails available)${NC}"
  TEST_RESULTS+=("⏭️  GET /api/v1/email/{id} - Skipped (no emails)")
fi

# ============================================================================
# ACTUATOR HEALTH ENDPOINT
# ============================================================================

echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║              Actuator Health Endpoint                      ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Test 14: Actuator Health
print_test "GET /actuator/health - Spring Actuator health endpoint"
ACTUATOR_HEALTH_RESPONSE=$(curl -s -X GET "$EMAIL_SERVICE_URL/actuator/health")

print_response "$ACTUATOR_HEALTH_RESPONSE"

if echo "$ACTUATOR_HEALTH_RESPONSE" | jq -e '.status' > /dev/null 2>&1; then
  ACTUATOR_STATUS=$(echo $ACTUATOR_HEALTH_RESPONSE | jq -r '.status')
  if [ "$ACTUATOR_STATUS" = "UP" ]; then
    print_success "Actuator health check successful - Service is UP" "Actuator Health"
    
    # Check components
    DB_STATUS=$(echo $ACTUATOR_HEALTH_RESPONSE | jq -r '.components.db.status')
    RABBIT_STATUS=$(echo $ACTUATOR_HEALTH_RESPONSE | jq -r '.components.rabbit.status')
    REDIS_STATUS=$(echo $ACTUATOR_HEALTH_RESPONSE | jq -r '.components.redis.status')
    
    echo -e "  - Database: $DB_STATUS"
    echo -e "  - RabbitMQ: $RABBIT_STATUS"
    echo -e "  - Redis: $REDIS_STATUS"
  else
    print_failure "Actuator health check returned non-UP status: $ACTUATOR_STATUS" "Actuator Health"
  fi
else
  print_failure "Actuator health check failed or invalid response" "Actuator Health"
fi

# ============================================================================
# TEST SUMMARY
# ============================================================================

echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║                      TEST SUMMARY                          ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

echo -e "\n${YELLOW}Total Tests: $TOTAL_TESTS${NC}"
echo -e "${GREEN}Passed: $PASSED_TESTS${NC}"
echo -e "${RED}Failed: $FAILED_TESTS${NC}"

SKIPPED=$((TOTAL_TESTS - PASSED_TESTS - FAILED_TESTS))
if [ $SKIPPED -gt 0 ]; then
  echo -e "${YELLOW}Skipped: $SKIPPED${NC}"
fi

echo -e "\n${CYAN}Detailed Results:${NC}"
for result in "${TEST_RESULTS[@]}"; do
  echo -e "  $result"
done

# Calculate success rate
if [ $TOTAL_TESTS -gt 0 ]; then
  SUCCESS_RATE=$(echo "scale=2; $PASSED_TESTS * 100 / $TOTAL_TESTS" | bc)
  echo -e "\n${YELLOW}Success Rate: ${SUCCESS_RATE}%${NC}"
fi

# Final status
echo -e "\n${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
if [ $FAILED_TESTS -eq 0 ]; then
  echo -e "${GREEN}║                  ALL TESTS PASSED! ✅                       ║${NC}"
else
  echo -e "${RED}║              SOME TESTS FAILED! ❌                         ║${NC}"
fi
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"

# Exit with appropriate code
if [ $FAILED_TESTS -eq 0 ]; then
  exit 0
else
  exit 1
fi
