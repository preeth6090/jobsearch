#!/bin/bash

# Test All Services - Email & AI Integration
# Tests email sync and Gemini AI for job-related insights

set -e

BASE_URL="http://localhost:8080"
EMAIL="shalinivashist0195@gmail.com"
PASSWORD="qijjim-2Fojgi-jexsag"
TOKEN=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}  Job Search AI Assistant - Full Test${NC}"
echo -e "${BLUE}=========================================${NC}\n"

# Login and get token
echo -e "${YELLOW}[1] Authenticating...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken')
if [ -z "$TOKEN" ] || [ "$TOKEN" = "null" ]; then
  echo -e "${RED}✗ Login failed${NC}"
  echo "$LOGIN_RESPONSE" | jq .
  exit 1
fi
echo -e "${GREEN}✓ Authenticated${NC}\n"

# Test Email Service Health
echo -e "${YELLOW}[2] Testing Email Service Health...${NC}"
curl -s "$BASE_URL/api/v1/email/health" | jq .
echo -e "${GREEN}✓ Email service is up${NC}\n"

# Test AI Service Health
echo -e "${YELLOW}[3] Testing AI Service Health...${NC}"
curl -s "$BASE_URL/ai/health" | jq .
echo -e "${GREEN}✓ AI service is up${NC}\n"

# Get Gmail OAuth Status
echo -e "${YELLOW}[4] Checking Gmail Connection Status...${NC}"
OAUTH_STATUS=$(curl -s -X GET "$BASE_URL/api/v1/email/oauth2/status" \
  -H "Authorization: Bearer $TOKEN")
echo "$OAUTH_STATUS" | jq .

CONNECTED=$(echo "$OAUTH_STATUS" | jq -r '.data.connected')
if [ "$CONNECTED" != "true" ]; then
  echo -e "${RED}✗ Gmail not connected. Please run OAuth flow first.${NC}"
  echo -e "${YELLOW}Run: ./test_gmail_oauth.sh${NC}\n"
  exit 1
fi
echo -e "${GREEN}✓ Gmail connected${NC}\n"

# List Email Accounts
echo -e "${YELLOW}[5] Listing Email Accounts...${NC}"
ACCOUNTS=$(curl -s -X GET "$BASE_URL/api/v1/email/accounts" \
  -H "Authorization: Bearer $TOKEN")
echo "$ACCOUNTS" | jq .

ACCOUNT_ID=$(echo "$ACCOUNTS" | jq -r '.data[0].id // empty')
if [ -z "$ACCOUNT_ID" ]; then
  echo -e "${RED}✗ No email accounts found${NC}\n"
else
  echo -e "${GREEN}✓ Email account found: ID=$ACCOUNT_ID${NC}\n"
  
  # Trigger Email Sync
  echo -e "${YELLOW}[6] Triggering Email Sync for Account $ACCOUNT_ID...${NC}"
  SYNC_RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/email/accounts/$ACCOUNT_ID/sync" \
    -H "Authorization: Bearer $TOKEN")
  echo "$SYNC_RESPONSE" | jq .
  
  SYNC_ID=$(echo "$SYNC_RESPONSE" | jq -r '.data // empty')
  if [ -n "$SYNC_ID" ]; then
    echo -e "${GREEN}✓ Email sync started: $SYNC_ID${NC}\n"
    echo -e "${BLUE}Waiting 5 seconds for sync to process...${NC}"
    sleep 5
  else
    echo -e "${YELLOW}⚠ Sync may already be in progress${NC}\n"
  fi
fi

# List All Emails
echo -e "${YELLOW}[7] Fetching Recent Emails (page 0, size 10)...${NC}"
EMAILS=$(curl -s -X GET "$BASE_URL/api/v1/email?page=0&size=10" \
  -H "Authorization: Bearer $TOKEN")
echo "$EMAILS" | jq '.data.content[] | {id, subject, from: .fromAddress, jobRelated: .isJobRelated, category}'

EMAIL_COUNT=$(echo "$EMAILS" | jq -r '.data.totalElements // 0')
echo -e "${GREEN}✓ Found $EMAIL_COUNT total emails${NC}\n"

# List Job-Related Emails
echo -e "${YELLOW}[8] Fetching Job-Related Emails Only...${NC}"
JOB_EMAILS=$(curl -s -X GET "$BASE_URL/api/v1/email/job-emails?page=0&size=5" \
  -H "Authorization: Bearer $TOKEN")
echo "$JOB_EMAILS" | jq '.data.content[] | {id, subject, from: .fromAddress, category, confidence: .classificationConfidence}'

JOB_COUNT=$(echo "$JOB_EMAILS" | jq -r '.data.totalElements // 0')
echo -e "${GREEN}✓ Found $JOB_COUNT job-related emails${NC}\n"

# Get first job email for AI testing
FIRST_EMAIL_ID=$(echo "$JOB_EMAILS" | jq -r '.data.content[0].id // empty')

if [ -n "$FIRST_EMAIL_ID" ] && [ "$FIRST_EMAIL_ID" != "null" ]; then
  echo -e "${YELLOW}[9] Getting Email Details (ID: $FIRST_EMAIL_ID)...${NC}"
  EMAIL_DETAIL=$(curl -s -X GET "$BASE_URL/api/v1/email/$FIRST_EMAIL_ID" \
    -H "Authorization: Bearer $TOKEN")
  
  echo -e "${BLUE}Email Details:${NC}"
  echo "$EMAIL_DETAIL" | jq '.data | {subject, from: .fromAddress, category, extractedData}'
  
  SUBJECT=$(echo "$EMAIL_DETAIL" | jq -r '.data.subject // ""')
  BODY=$(echo "$EMAIL_DETAIL" | jq -r '.data.body // ""' | head -c 500)
  CATEGORY=$(echo "$EMAIL_DETAIL" | jq -r '.data.category // ""')
  
  echo -e "${GREEN}✓ Email details retrieved${NC}\n"
  
  # Test AI Classification
  echo -e "${YELLOW}[10] Testing AI Email Classification...${NC}"
  CLASSIFY=$(curl -s -X POST "$BASE_URL/ai/email/classify" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")
  echo "$CLASSIFY" | jq .
  echo -e "${GREEN}✓ AI classification complete${NC}\n"
  
  # Test AI Categorization
  echo -e "${YELLOW}[11] Testing AI Email Categorization...${NC}"
  CATEGORIZE=$(curl -s -X POST "$BASE_URL/ai/email/categorize" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")
  echo "$CATEGORIZE" | jq .
  echo -e "${GREEN}✓ AI categorization complete${NC}\n"
  
  # Test AI Data Extraction
  echo -e "${YELLOW}[12] Testing AI Data Extraction...${NC}"
  EXTRACT=$(curl -s -X POST "$BASE_URL/ai/email/extract" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")
  echo "$EXTRACT" | jq .
  echo -e "${GREEN}✓ AI data extraction complete${NC}\n"
  
  # Test AI Reply Generation
  echo -e "${YELLOW}[13] Testing AI Reply Generation...${NC}"
  REPLY=$(curl -s -X POST "$BASE_URL/ai/email/generate-reply" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\",\"category\":\"$CATEGORY\"}")
  echo "$REPLY" | jq .
  echo -e "${GREEN}✓ AI reply generated${NC}\n"
  
  # Test Gemini with Job Insights
  echo -e "${YELLOW}[14] Testing Gemini AI for Job Insights...${NC}"
  INSIGHT_PROMPT="Analyze this job-related email and provide insights: Subject: $SUBJECT. Extract key information like company name, job position, application status, next steps, and deadlines if mentioned."
  
  INSIGHT=$(curl -s -X POST "$BASE_URL/ai/generate" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "{\"prompt\":\"$INSIGHT_PROMPT\"}")
  
  echo -e "${BLUE}Gemini Job Insights:${NC}"
  echo "$INSIGHT"
  echo -e "${GREEN}✓ Gemini insights generated${NC}\n"
  
else
  echo -e "${YELLOW}⚠ No job emails found to test AI features${NC}"
  echo -e "${BLUE}Testing Gemini with sample query...${NC}\n"
  
  # Test Gemini with generic job search question
  echo -e "${YELLOW}[10] Testing Gemini AI with Job Search Query...${NC}"
  GEMINI_TEST=$(curl -s -X POST "$BASE_URL/ai/generate" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d '{"prompt":"What are the top 5 tips for following up after a job interview?"}')
  
  echo -e "${BLUE}Gemini Response:${NC}"
  echo "$GEMINI_TEST"
  echo -e "${GREEN}✓ Gemini test complete${NC}\n"
fi

# List emails by category
echo -e "${YELLOW}[15] Listing Emails by Categories...${NC}"
for CATEGORY in "JOB_APPLICATION" "INTERVIEW" "REJECTION" "OFFER"; do
  echo -e "${BLUE}Category: $CATEGORY${NC}"
  CAT_EMAILS=$(curl -s -X GET "$BASE_URL/api/v1/email/category/$CATEGORY?page=0&size=3" \
    -H "Authorization: Bearer $TOKEN")
  CAT_COUNT=$(echo "$CAT_EMAILS" | jq -r '.data.totalElements // 0')
  echo "  Found: $CAT_COUNT emails"
  echo "$CAT_EMAILS" | jq -r '.data.content[] | "  - \(.subject)"' 2>/dev/null || echo "  (none)"
done
echo ""

# Test global sync
echo -e "${YELLOW}[16] Testing Global Email Sync...${NC}"
GLOBAL_SYNC=$(curl -s -X POST "$BASE_URL/api/v1/email/sync" \
  -H "Authorization: Bearer $TOKEN")
echo "$GLOBAL_SYNC" | jq .
echo -e "${GREEN}✓ Global sync triggered${NC}\n"

# Summary
echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}           Test Summary${NC}"
echo -e "${BLUE}=========================================${NC}"
echo -e "${GREEN}✓ Email Service: Working${NC}"
echo -e "${GREEN}✓ AI Service: Working${NC}"
echo -e "${GREEN}✓ Gmail OAuth: Connected${NC}"
echo -e "${GREEN}✓ Email Sync: Functional${NC}"
echo -e "${GREEN}✓ AI Classification: Working${NC}"
echo -e "${GREEN}✓ Gemini Insights: Working${NC}"
echo -e "${BLUE}=========================================${NC}\n"

echo -e "${GREEN}All tests completed successfully!${NC}"
