# GROQ Integration Testing Guide

## Quick Summary

✅ **Integration Status**: Complete
- All 21 files created successfully
- Compilation successful
- All 12 unit tests passing
- 5 REST endpoints ready for testing

## Components Overview

### Configuration
- **File**: `application.yml`
- **Environment Variable**: `GROQ_API_KEY`
- **Default Model**: `llama3-70b-8192`
- **Timeout**: 10s connect, 30s read
- **Retry**: 3 attempts with exponential backoff

### API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/ai/chat` | General chat completion |
| POST | `/api/v1/ai/interview/question` | Generate interview questions |
| POST | `/api/v1/ai/interview/evaluate` | Evaluate candidate answers |
| POST | `/api/v1/ai/summarize/email` | Email summarization |
| POST | `/api/v1/ai/score` | Score text quality |

## Testing Steps

### 1. Prerequisites

Get your GROQ API key:
```bash
# Visit: https://console.groq.com/keys
# Create an account if you don't have one
# Generate a new API key
```

### 2. Set Environment Variable

```bash
# Set the API key
export GROQ_API_KEY="gsk_your_actual_key_here"

# Verify it's set
echo $GROQ_API_KEY
```

### 3. Start the Service

```bash
# From the ai-service directory
cd /Users/shalini/shaliniProjects/vsCode/JobSearchAIAssistant/ai-service

# Build and run
mvn clean install -DskipTests
mvn spring-boot:run
```

### 4. Test Endpoints

#### 4.1 Simple Chat
```bash
curl -X POST http://localhost:8082/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Explain what GROQ is in one sentence"
  }'
```

#### 4.2 Chat with System Prompt
```bash
curl -X POST http://localhost:8082/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Tell me a joke about programming",
    "systemPrompt": "You are a witty software engineer",
    "temperature": 0.9
  }'
```

#### 4.3 Generate Interview Question
```bash
curl -X POST http://localhost:8082/api/v1/ai/interview/question \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Senior Java Developer",
    "topic": "Spring Boot",
    "difficulty": "INTERMEDIATE"
  }'
```

#### 4.4 Evaluate Interview Answer
```bash
curl -X POST http://localhost:8082/api/v1/ai/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is dependency injection?",
    "answer": "Dependency injection is a design pattern where objects receive their dependencies from external sources rather than creating them internally.",
    "expectedKeyPoints": ["design pattern", "external dependencies", "loose coupling"]
  }'
```

#### 4.5 Summarize Email
```bash
curl -X POST 'http://localhost:8082/api/v1/ai/summarize/email?maxLength=100' \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Project Status Update",
    "body": "Hi team, I wanted to provide an update on the current project status. We have completed the backend API development and testing. The frontend is 80% complete. We are on track to meet the deadline next Friday. Please let me know if you have any questions."
  }'
```

#### 4.6 Score Resume
```bash
curl -X POST http://localhost:8082/api/v1/ai/score \
  -H "Content-Type: application/json" \
  -d '{
    "textType": "resume",
    "content": "Software Engineer with 5 years experience in Java, Spring Boot, and microservices. Led team of 4 developers. Built scalable APIs handling 1M requests/day."
  }'
```

#### 4.7 Score Cover Letter
```bash
curl -X POST http://localhost:8082/api/v1/ai/score \
  -H "Content-Type: application/json" \
  -d '{
    "textType": "cover letter",
    "content": "Dear Hiring Manager, I am excited to apply for the Senior Java Developer position. My experience with Spring Boot and microservices aligns perfectly with your requirements."
  }'
```

## Expected Results

### Success Response Format
```json
{
  "success": true,
  "message": "Success",
  "data": {
    "reply": "GROQ is an AI infrastructure company...",
    "model": "llama3-70b-8192",
    "usage": {
      "promptTokens": 10,
      "completionTokens": 25,
      "totalTokens": 35
    },
    "durationMs": 1234
  },
  "timestamp": "2025-12-10T18:15:30.123Z"
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error message here",
  "error": {
    "code": "GROQ_ERROR",
    "message": "AI service error: Invalid request"
  },
  "timestamp": "2025-12-10T18:15:30.123Z"
}
```

## Verification Checklist

- [ ] Service starts without errors
- [ ] API key is recognized
- [ ] Simple chat works
- [ ] System prompts are respected
- [ ] Interview question generation works
- [ ] Answer evaluation provides feedback
- [ ] Email summarization works
- [ ] Text scoring provides scores
- [ ] Token usage is tracked
- [ ] Response times are reasonable (< 5s)
- [ ] Error handling works (try with invalid input)
- [ ] Rate limiting is handled gracefully

## Performance Benchmarks

Expected response times with GROQ:
- Simple chat: 0.5-2s
- Interview questions: 1-3s
- Answer evaluation: 1-4s
- Email summary: 0.5-2s
- Text scoring: 1-3s

## Troubleshooting

### Issue: "Unauthorized" or "Invalid API key"
**Solution**: Verify GROQ_API_KEY is set correctly
```bash
export GROQ_API_KEY="gsk_your_actual_key_here"
```

### Issue: "Connection refused"
**Solution**: Ensure service is running on port 8082
```bash
# Check if port is in use
lsof -i :8082

# If not running, start the service
mvn spring-boot:run
```

### Issue: "Rate limit exceeded"
**Solution**: Wait 60 seconds or upgrade GROQ plan
- Free tier: 30 requests/minute
- See retry-after header in response

### Issue: "Timeout"
**Solution**: Increase timeout in application.yml
```yaml
groq:
  api:
    connect-timeout: 15000  # 15 seconds
    read-timeout: 45000     # 45 seconds
```

## Integration Test Results

### Unit Tests ✅
```
Tests run: 12, Failures: 0, Errors: 0, Skipped: 0
- testChatSuccess ✅
- testChatWithConversation ✅
- testRateLimitException ✅
- testBadRequestException ✅
- testUnauthorizedException ✅
- testRetryOn500 ✅
- testMaxRetriesExceeded ✅
- testGenerateInterviewQuestion ✅
- testEvaluateInterviewAnswer ✅
- testSummarizeEmail ✅
- testScoreText ✅
- testCustomParameters ✅
```

## Next Steps

1. ✅ Unit tests passed
2. ⏳ Manual API testing (requires GROQ API key)
3. ⏳ Integration testing with other services
4. ⏳ Load testing
5. ⏳ Production deployment

## Documentation

- **Integration Guide**: `GROQ_INTEGRATION.md`
- **Quick Examples**: `GROQ_EXAMPLES.md`
- **This Guide**: `GROQ_TESTING_GUIDE.md`

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review logs: `target/logs/ai-service.log`
3. Enable debug logging:
   ```yaml
   logging:
     level:
       com.jobassistant.ai.groq: DEBUG
   ```
4. Check GROQ status: https://status.groq.com/
5. Review GROQ docs: https://console.groq.com/docs

---

**Status**: ✅ Ready for manual testing with real API key
**Last Updated**: 2025-12-10
