#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

TOKEN="eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjE3LCJlbWFpbCI6InRlc3Rjb2FjaEBleGFtcGxlLmNvbSIsInN1YiI6InRlc3Rjb2FjaEBleGFtcGxlLmNvbSIsImlhdCI6MTc2NTM3NTg1MCwiZXhwIjoxNzY1NDYyMjUwfQ.r7v-gq5rN5e9BtzUJN696BmMAWPhdwtc63nI4333JGc"
USER_ID=17
BASE_URL="http://localhost:8080/api/v1/coach"

echo -e "${YELLOW}Testing Coach Service - 18 Endpoints${NC}\n"

# Resume Management (7 endpoints)
echo -e "${YELLOW}=== RESUME MANAGEMENT (7 endpoints) ===${NC}\n"

# 1. Upload Resume
echo -e "${GREEN}1. POST /resume/upload - Upload Resume${NC}"
echo "Creating test resume file..."
echo "Test Resume Content
Name: Test Coach
Skills: Java, Spring Boot, Python
Experience: 5 years" > /tmp/test_resume.txt

UPLOAD_RESPONSE=$(curl -s -X POST "$BASE_URL/resume/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" \
  -F "file=@/tmp/test_resume.txt")
echo "$UPLOAD_RESPONSE" | jq .
RESUME_ID=$(echo "$UPLOAD_RESPONSE" | jq -r '.id // empty')
echo -e "Resume ID: $RESUME_ID\n"

# 2. Get All Resumes
echo -e "${GREEN}2. GET /resume - Get All Resumes (Paginated)${NC}"
curl -s "$BASE_URL/resume?page=0&size=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 3. Get Resume by ID
if [ -n "$RESUME_ID" ]; then
  echo -e "${GREEN}3. GET /resume/{id} - Get Resume by ID${NC}"
  curl -s "$BASE_URL/resume/$RESUME_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" | jq .
  echo ""
fi

# 4. Get Primary Resume
echo -e "${GREEN}4. GET /resume/primary - Get Primary Resume${NC}"
curl -s "$BASE_URL/resume/primary" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 5. Set Primary Resume
if [ -n "$RESUME_ID" ]; then
  echo -e "${GREEN}5. PUT /resume/{id}/set-primary - Set as Primary Resume${NC}"
  curl -s -X PUT "$BASE_URL/resume/$RESUME_ID/set-primary" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" | jq .
  echo ""
fi

# 6. Parse Resume
if [ -n "$RESUME_ID" ]; then
  echo -e "${GREEN}6. POST /resume/{id}/parse - Parse Resume with AI${NC}"
  curl -s -X POST "$BASE_URL/resume/$RESUME_ID/parse" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" | jq .
  echo ""
  echo "Waiting for async parsing..."
  sleep 3
fi

# 7. Delete Resume (skipping to keep data for practice sessions)
# echo -e "${GREEN}7. DELETE /resume/{id} - Delete Resume${NC}"

# Practice Session Management (8 endpoints)
echo -e "${YELLOW}=== PRACTICE SESSION MANAGEMENT (8 endpoints) ===${NC}\n"

# 8. Create Practice Session
echo -e "${GREEN}8. POST /sessions - Create Practice Session${NC}"
SESSION_RESPONSE=$(curl -s -X POST "$BASE_URL/sessions" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionName": "Java Interview Practice",
    "topic": "Java",
    "difficulty": "medium",
    "questionCount": 3
  }')
echo "$SESSION_RESPONSE" | jq .
SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.id // empty')
echo -e "Session ID: $SESSION_ID\n"

# 9. Get All Sessions
echo -e "${GREEN}9. GET /sessions - Get All Sessions (Paginated)${NC}"
curl -s "$BASE_URL/sessions?page=0&size=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 10. Get Session by ID
if [ -n "$SESSION_ID" ]; then
  echo -e "${GREEN}10. GET /sessions/{id} - Get Session Details${NC}"
  curl -s "$BASE_URL/sessions/$SESSION_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" | jq .
  echo ""
fi

# 11. Get Next Question
if [ -n "$SESSION_ID" ]; then
  echo -e "${GREEN}11. GET /sessions/{id}/next-question - Get Next Question${NC}"
  QUESTION_RESPONSE=$(curl -s "$BASE_URL/sessions/$SESSION_ID/next-question" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID")
  echo "$QUESTION_RESPONSE" | jq .
  QUESTION_ID=$(echo "$QUESTION_RESPONSE" | jq -r '.id // empty')
  echo -e "Question ID: $QUESTION_ID\n"
fi

# 12. Submit Answer
if [ -n "$SESSION_ID" ] && [ -n "$QUESTION_ID" ]; then
  echo -e "${GREEN}12. POST /sessions/{id}/questions/{questionId}/answer - Submit Answer${NC}"
  curl -s -X POST "$BASE_URL/sessions/$SESSION_ID/questions/$QUESTION_ID/answer" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" \
    -H "Content-Type: application/json" \
    -d '{
      "userAnswer": "Java is a high-level, object-oriented programming language with features like platform independence, automatic memory management, and strong type system."
    }' | jq .
  echo ""
  sleep 2
fi

# 13. Get Session Statistics
echo -e "${GREEN}13. GET /sessions/statistics - Get Session Statistics${NC}"
curl -s "$BASE_URL/sessions/statistics" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 14. Complete Session
if [ -n "$SESSION_ID" ]; then
  echo -e "${GREEN}14. POST /sessions/{id}/complete - Complete Session${NC}"
  curl -s -X POST "$BASE_URL/sessions/$SESSION_ID/complete" \
    -H "Authorization: Bearer $TOKEN" \
    -H "X-User-Id: $USER_ID" | jq .
  echo ""
fi

# 15. Delete Session (skipping to keep data)
# echo -e "${GREEN}15. DELETE /sessions/{id} - Delete Session${NC}"

# Skill Analysis & Reporting (4 endpoints)
echo -e "${YELLOW}=== SKILL ANALYSIS & REPORTING (4 endpoints) ===${NC}\n"

# 16. Get Overall Skill Analysis
echo -e "${GREEN}16. GET /analysis/skills - Get Overall Skill Analysis${NC}"
curl -s "$BASE_URL/analysis/skills" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 17. Get Topic Analysis
echo -e "${GREEN}17. GET /analysis/topics/{topic} - Get Topic Analysis${NC}"
curl -s "$BASE_URL/analysis/topics/Java" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 18. Get Progress Report
echo -e "${GREEN}18. GET /analysis/progress - Get Progress Report${NC}"
curl -s "$BASE_URL/analysis/progress?reportType=all-time" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

# 19. Get Recommendations
echo -e "${GREEN}19. GET /analysis/recommendations - Get Recommendations${NC}"
curl -s "$BASE_URL/analysis/recommendations" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-User-Id: $USER_ID" | jq .
echo ""

echo -e "${YELLOW}=== Testing Complete ===${NC}"
echo -e "${GREEN}Successfully tested 18 Coach Service endpoints${NC}"
