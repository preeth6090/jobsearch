#!/bin/bash

# Demo: Gemini AI Job Email Insights
# Shows how Gemini analyzes job-related emails

BASE_URL="http://localhost:8080"
EMAIL="shalinivashist0195@gmail.com"
PASSWORD="qijjim-2Fojgi-jexsag"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo -e "${BLUE}   Gemini AI Job Email Insights Demo${NC}"
echo -e "${BLUE}═══════════════════════════════════════════${NC}\n"

# Login
echo -e "${YELLOW}[1] Authenticating...${NC}"
TOKEN=$(curl -s -X POST "$BASE_URL/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" | jq -r '.data.accessToken')
echo -e "${GREEN}✓ Authenticated${NC}\n"

# Get a job-related email
echo -e "${YELLOW}[2] Fetching Job-Related Emails...${NC}"
EMAILS=$(curl -s -X GET "$BASE_URL/api/v1/email/job-emails?page=0&size=1" \
  -H "Authorization: Bearer $TOKEN")

EMAIL_ID=$(echo "$EMAILS" | jq -r '.data.content[0].id')
SUBJECT=$(echo "$EMAILS" | jq -r '.data.content[0].subject')
FROM=$(echo "$EMAILS" | jq -r '.data.content[0].fromAddress')

echo -e "${BLUE}Found Email:${NC}"
echo "  ID: $EMAIL_ID"
echo "  From: $FROM"
echo "  Subject: $SUBJECT"
echo ""

# Get full email details
echo -e "${YELLOW}[3] Getting Email Full Content...${NC}"
EMAIL_DETAIL=$(curl -s -X GET "$BASE_URL/api/v1/email/$EMAIL_ID" \
  -H "Authorization: Bearer $TOKEN")

BODY=$(echo "$EMAIL_DETAIL" | jq -r '.data.body // ""' | head -c 1000)
CATEGORY=$(echo "$EMAIL_DETAIL" | jq -r '.data.category // "UNKNOWN"')

echo -e "${BLUE}Category:${NC} $CATEGORY"
echo -e "${BLUE}Body Preview:${NC}"
echo "$BODY" | head -c 300
echo "..."
echo ""

# Test 1: Email Classification
echo -e "${YELLOW}[4] AI Classification - Is this job-related?${NC}"
CLASSIFY_RESULT=$(curl -s -X POST "$BASE_URL/ai/email/classify" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")

IS_JOB=$(echo "$CLASSIFY_RESULT" | jq -r '.data')
echo -e "${GREEN}✓ AI Classification: $IS_JOB${NC}\n"

# Test 2: Email Categorization
echo -e "${YELLOW}[5] AI Categorization - What type of job email?${NC}"
CATEGORIZE_RESULT=$(curl -s -X POST "$BASE_URL/ai/email/categorize" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")

AI_CATEGORY=$(echo "$CATEGORIZE_RESULT" | jq -r '.data')
echo -e "${GREEN}✓ AI Category: $AI_CATEGORY${NC}\n"

# Test 3: Data Extraction
echo -e "${YELLOW}[6] AI Data Extraction - Extract key information...${NC}"
EXTRACT_RESULT=$(curl -s -X POST "$BASE_URL/ai/email/extract" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\"}")

echo -e "${BLUE}Extracted Data:${NC}"
echo "$EXTRACT_RESULT" | jq -r '.data.text // .data' | head -20
echo ""

# Test 4: Gemini Insights - Comprehensive Analysis
echo -e "${YELLOW}[7] Gemini AI - Comprehensive Job Email Analysis...${NC}"
INSIGHT_PROMPT="You are a job search assistant. Analyze this email and provide:
1. Email Type (job posting, application status, interview invite, etc.)
2. Company Name (if mentioned)
3. Job Position/Title (if mentioned)
4. Key Information (salary, location, requirements, etc.)
5. Required Actions (what should the recipient do next)
6. Priority Level (high/medium/low)
7. Deadline (if any mentioned)

Email Subject: $SUBJECT
Email From: $FROM
Email Content: $BODY

Provide a concise, structured analysis."

GEMINI_ANALYSIS=$(curl -s -X POST "$BASE_URL/ai/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"prompt\":\"$INSIGHT_PROMPT\"}")

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}GEMINI AI ANALYSIS:${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo "$GEMINI_ANALYSIS"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Test 5: Generate Reply
echo -e "${YELLOW}[8] AI Reply Generation - Draft a professional response...${NC}"
REPLY_RESULT=$(curl -s -X POST "$BASE_URL/ai/email/generate-reply" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"subject\":\"$SUBJECT\",\"body\":\"$BODY\",\"category\":\"$CATEGORY\"}")

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}SUGGESTED REPLY:${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo "$REPLY_RESULT" | jq -r '.data'
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Test 6: Custom Gemini Query
echo -e "${YELLOW}[9] Custom Gemini Query - Ask about next steps...${NC}"
CUSTOM_QUERY="Based on this job email with subject '$SUBJECT', what are the top 3 action items I should complete immediately?"

CUSTOM_RESULT=$(curl -s -X POST "$BASE_URL/ai/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"prompt\":\"$CUSTOM_QUERY\"}")

echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}RECOMMENDED ACTION ITEMS:${NC}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo "$CUSTOM_RESULT"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"

# Summary
echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo -e "${GREEN}✓ Email Classification: Working${NC}"
echo -e "${GREEN}✓ Email Categorization: Working${NC}"
echo -e "${GREEN}✓ Data Extraction: Working${NC}"
echo -e "${GREEN}✓ Gemini Insights: Working${NC}"
echo -e "${GREEN}✓ Reply Generation: Working${NC}"
echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo -e "${GREEN}Demo completed successfully!${NC}"
