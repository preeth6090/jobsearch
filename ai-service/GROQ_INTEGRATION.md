# GROQ LLM Integration Guide

## Overview

This service integrates with GROQ's high-performance LLM API to provide AI-powered features including:

- **Chat Completions**: General-purpose text generation
- **Interview Coaching**: Question generation and answer evaluation
- **Email Summarization**: Concise email summaries
- **Text Scoring**: Quality assessment for resumes, cover letters, etc.
- **Conversation Management**: Multi-turn conversations with context

## Architecture

### Components

1. **GroqAIService** - Core service for GROQ API integration
2. **GroqChatController** - REST endpoints for AI features
3. **GroqConfig** - WebClient configuration with retry/timeout
4. **GroqProperties** - Externalized configuration
5. **DTOs** - Request/Response data transfer objects
6. **Exceptions** - Custom exception handling

### Package Structure

```
com.jobassistant.ai.groq/
├── config/
│   ├── GroqConfig.java          # WebClient configuration
│   └── GroqProperties.java      # Configuration properties
├── controller/
│   └── GroqChatController.java  # REST endpoints
├── dto/
│   ├── ChatRequest.java         # General chat request
│   ├── ChatResponse.java        # Chat response
│   ├── GroqChatRequest.java     # GROQ API request
│   ├── GroqChatResponse.java    # GROQ API response
│   ├── Message.java             # Chat message
│   ├── Choice.java              # Response choice
│   ├── Usage.java               # Token usage info
│   ├── InterviewQuestionRequest.java
│   └── EvaluateAnswerRequest.java
├── exception/
│   ├── GroqClientException.java
│   └── GroqRateLimitException.java
└── service/
    └── GroqAIService.java       # Core AI service
```

## Configuration

### Environment Variables

Set the following environment variable:

```bash
export GROQ_API_KEY="your-groq-api-key-here"
```

### Application Properties

In `application.yml`:

```yaml
groq:
  api:
    key: ${GROQ_API_KEY:your_groq_api_key_here}
    url: ${GROQ_API_URL:https://api.groq.com/openai/v1}
    default-model: ${GROQ_MODEL:llama3-70b-8192}
    connect-timeout: 10000
    read-timeout: 30000
    max-retry-attempts: 3
    retry-backoff-ms: 1000
    default-temperature: 0.7
    default-max-tokens: 1024
    enable-request-logging: false
```

### Available Models

- `llama3-8b-8192` - Fast, 8B parameters (recommended for quick responses)
- `llama3-70b-8192` - Balanced, 70B parameters (default, best quality)
- `mixtral-8x7b-32768` - Long context, 32K tokens (for large documents)

### Configuration Options

| Property | Description | Default |
|----------|-------------|---------|
| `key` | GROQ API key | Required |
| `url` | GROQ API base URL | `https://api.groq.com/openai/v1` |
| `default-model` | Default model to use | `llama3-70b-8192` |
| `connect-timeout` | Connection timeout (ms) | `10000` |
| `read-timeout` | Read timeout (ms) | `30000` |
| `max-retry-attempts` | Max retry attempts | `3` |
| `retry-backoff-ms` | Retry delay (ms) | `1000` |
| `default-temperature` | Default temperature (0-2) | `0.7` |
| `default-max-tokens` | Default max tokens | `1024` |
| `enable-request-logging` | Enable debug logging | `false` |

## API Endpoints

### 1. Chat Completion

General-purpose chat endpoint for text generation.

**Endpoint**: `POST /api/v1/ai/chat`

**Request**:
```json
{
  "prompt": "Explain microservices architecture",
  "systemPrompt": "You are a senior software architect",
  "temperature": 0.7,
  "maxTokens": 500
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "reply": "Microservices architecture is...",
    "model": "llama3-70b-8192",
    "usage": {
      "promptTokens": 25,
      "completionTokens": 150,
      "totalTokens": 175
    },
    "durationMs": 1234
  }
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:8086/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is polymorphism in Java?",
    "systemPrompt": "You are a helpful programming tutor"
  }'
```

### 2. Generate Interview Question

Generate interview questions for specific roles and topics.

**Endpoint**: `POST /api/v1/ai/interview/question`

**Request**:
```json
{
  "role": "Software Engineer",
  "topic": "System Design",
  "difficulty": "Medium"
}
```

**Response**:
```json
{
  "success": true,
  "data": "Design a URL shortening service like bit.ly. Discuss the database schema, API endpoints, and how you would handle high traffic.",
  "message": "Question generated successfully"
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:8086/api/v1/ai/interview/question \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Software Engineer",
    "topic": "Java",
    "difficulty": "Hard"
  }'
```

### 3. Evaluate Interview Answer

Evaluate a candidate's interview answer with detailed feedback.

**Endpoint**: `POST /api/v1/ai/interview/evaluate`

**Request**:
```json
{
  "question": "What is polymorphism in Java?",
  "answer": "Polymorphism allows objects to take many forms...",
  "expectedKeyPoints": "Should mention inheritance, method overriding, runtime binding"
}
```

**Response**:
```json
{
  "success": true,
  "data": "Score: 8/10\n\nStrengths:\n- Good understanding of basic concept\n- Clear explanation\n\nAreas for improvement:\n- Missing discussion of runtime binding\n- Could provide code examples\n\nKey points covered: 2/3"
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:8086/api/v1/ai/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Explain REST API design principles",
    "answer": "REST APIs should use HTTP methods appropriately...",
    "expectedKeyPoints": "Stateless, Resource-based URLs, HTTP methods, Status codes"
  }'
```

### 4. Summarize Email

Generate concise summaries of email content.

**Endpoint**: `POST /api/v1/ai/summarize/email`

**Request**:
```json
{
  "subject": "Interview Invitation - Software Engineer Position",
  "body": "Dear John, We were impressed with your application...",
  "maxLength": 50
}
```

**Response**:
```json
{
  "success": true,
  "data": "Interview scheduled for Software Engineer position. Meeting on Tuesday at 2 PM via Zoom. Prepare portfolio and technical questions."
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:8086/api/v1/ai/summarize/email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Job Offer",
    "body": "We are pleased to offer you the position of Senior Developer...",
    "maxLength": 30
  }'
```

### 5. Score Text Quality

Score and provide feedback on text quality (resume, cover letter, etc.).

**Endpoint**: `POST /api/v1/ai/score`

**Request**:
```json
{
  "textType": "resume",
  "content": "Experienced Software Engineer with 5 years in backend development..."
}
```

**Response**:
```json
{
  "success": true,
  "data": "Overall Score: 82/100\n\nStrengths:\n- Clear experience section\n- Quantifiable achievements\n- Good formatting\n\nWeaknesses:\n- Missing technical skills section\n- No links to projects/GitHub\n\nActionable Improvements:\n1. Add a skills matrix with technologies\n2. Include links to portfolio/GitHub\n3. Add certifications if any"
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:8086/api/v1/ai/score \
  -H "Content-Type: application/json" \
  -d '{
    "textType": "cover letter",
    "content": "Dear Hiring Manager, I am writing to express my interest..."
  }'
```

## Features

### 1. Automatic Retry with Exponential Backoff

The service automatically retries failed requests with exponential backoff for:
- 5xx server errors
- 429 rate limit errors
- Network/timeout errors

Configuration:
```yaml
groq:
  api:
    max-retry-attempts: 3
    retry-backoff-ms: 1000
```

### 2. Rate Limit Handling

Automatic detection and handling of rate limits:
- Throws `GroqRateLimitException` with retry-after information
- Logs warning with retry delay
- Automatically retries with backoff

### 3. Timeout Configuration

Configurable timeouts to prevent hanging requests:
```yaml
groq:
  api:
    connect-timeout: 10000  # 10 seconds
    read-timeout: 30000     # 30 seconds
```

### 4. Request Validation

All endpoints validate input:
- Required fields (prompt, role, topic, etc.)
- Maximum lengths (10,000 chars for prompts)
- Valid parameter ranges

### 5. Token Usage Tracking

All responses include token usage information:
```json
{
  "usage": {
    "promptTokens": 25,
    "completionTokens": 150,
    "totalTokens": 175
  }
}
```

### 6. Observability

Comprehensive logging:
- Request/response logging (optional, disabled by default for security)
- Success metrics (model, duration, tokens)
- Error metrics (status, code, message)
- Retry attempts

Example logs:
```
INFO  - GroqAIService initialized with model: llama3-70b-8192
INFO  - Calling GROQ API - Model: llama3-70b-8192, Messages: 2
INFO  - GROQ API success - Model: llama3-70b-8192, Duration: 1234ms, Tokens: 175 (prompt: 25, completion: 150)
```

## Error Handling

### Exception Hierarchy

```
GroqClientException (base)
├── GroqRateLimitException (429 rate limit)
└── Other HTTP errors (4xx, 5xx)
```

### Error Responses

All errors return standardized format:

```json
{
  "success": false,
  "data": null,
  "message": "AI service error: Rate limit exceeded",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "GROQ API rate limit exceeded. Please retry after 60 seconds."
  }
}
```

### HTTP Status Mapping

| GROQ Status | Exception | Mapped Status | Description |
|-------------|-----------|---------------|-------------|
| 400 | GroqClientException | 502 Bad Gateway | Invalid request |
| 401 | GroqClientException | 502 Bad Gateway | Unauthorized (invalid API key) |
| 429 | GroqRateLimitException | 502 Bad Gateway | Rate limit exceeded |
| 500 | GroqClientException | 502 Bad Gateway | GROQ server error |
| Timeout | GroqClientException | 500 Internal Error | Request timeout |

## Security Best Practices

### ✅ DO

1. **Use Environment Variables**:
   ```bash
   export GROQ_API_KEY="gsk_..."
   ```

2. **Disable Request Logging in Production**:
   ```yaml
   groq:
     api:
       enable-request-logging: false
   ```

3. **Implement Rate Limiting** (at application level)
4. **Validate and Sanitize User Input**
5. **Set Reasonable Token Limits**

### ❌ DON'T

1. ❌ Hard-code API keys in source code
2. ❌ Log API keys or full prompts with sensitive data
3. ❌ Allow unlimited prompt lengths
4. ❌ Expose GROQ errors directly to users
5. ❌ Enable request logging in production

## Testing

### Unit Tests

Run unit tests:
```bash
cd ai-service
mvn test -Dtest=GroqAIServiceTest
```

### Integration Testing

Test with real GROQ API:
```bash
# Set API key
export GROQ_API_KEY="your-key"

# Test chat endpoint
curl -X POST http://localhost:8086/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello, how are you?"}'
```

## Performance

### Response Times

Typical response times (with llama3-70b-8192):
- Simple queries: 500-1000ms
- Interview questions: 1000-2000ms
- Text evaluation: 2000-3000ms
- Long summaries: 2000-4000ms

### Optimization Tips

1. **Use faster models for simple tasks**:
   ```json
   {
     "model": "llama3-8b-8192",
     "prompt": "Quick question..."
   }
   ```

2. **Set appropriate max_tokens**:
   ```json
   {
     "maxTokens": 256,
     "prompt": "Brief summary needed"
   }
   ```

3. **Use lower temperature for factual content**:
   ```json
   {
     "temperature": 0.3,
     "prompt": "Technical documentation"
   }
   ```

## Monitoring

### Metrics to Track

1. **Request Rate**: Requests per minute
2. **Success Rate**: Successful / Total requests
3. **Latency**: p50, p95, p99 response times
4. **Token Usage**: Average tokens per request
5. **Error Rate**: By error type (4xx, 5xx, timeout)
6. **Retry Rate**: Percentage of requests requiring retry

### Health Check

The AI service health endpoint includes GROQ status:
```bash
curl http://localhost:8086/ai/health
```

## Troubleshooting

### Common Issues

1. **"GROQ API error: Unauthorized"**
   - Check `GROQ_API_KEY` environment variable
   - Verify API key is valid and active

2. **"Rate limit exceeded"**
   - Wait for retry-after period
   - Implement application-level rate limiting
   - Consider upgrading GROQ plan

3. **"Request timeout"**
   - Increase `read-timeout` value
   - Reduce `max-tokens` in request
   - Check network connectivity

4. **"Invalid model"**
   - Verify model name is correct
   - Check model availability in GROQ console

### Debug Mode

Enable debug logging:
```yaml
logging:
  level:
    com.jobassistant.ai.groq: DEBUG

groq:
  api:
    enable-request-logging: true
```

## Migration from Gemini

To migrate existing Gemini code to GROQ:

1. **Update Service Injection**:
   ```java
   // Before
   @Autowired
   private GeminiService geminiService;
   
   // After
   @Autowired
   private GroqAIService groqAIService;
   ```

2. **Update Method Calls**:
   ```java
   // Before
   String response = geminiService.generateContent(prompt);
   
   // After
   String response = groqAIService.chat(systemPrompt, prompt);
   ```

3. **Update Configuration**:
   ```yaml
   # Add GROQ config alongside Gemini
   groq:
     api:
       key: ${GROQ_API_KEY}
       # ... other config
   ```

## References

- [GROQ API Documentation](https://console.groq.com/docs)
- [GROQ API Reference](https://console.groq.com/docs/api-reference)
- [Available Models](https://console.groq.com/docs/models)
- [OpenAI API Compatibility](https://console.groq.com/docs/openai)

## Support

For issues or questions:
1. Check this documentation
2. Review unit tests for usage examples
3. Enable debug logging for troubleshooting
4. Contact the Job Assistant development team
