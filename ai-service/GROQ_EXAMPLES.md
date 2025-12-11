# GROQ Integration - Quick Start Examples

## Setup

1. **Get GROQ API Key**:
   - Visit https://console.groq.com/
   - Sign up and create an API key
   - Copy your API key (starts with `gsk_`)

2. **Set Environment Variable**:
   ```bash
   export GROQ_API_KEY="gsk_your_api_key_here"
   ```

3. **Start the AI Service**:
   ```bash
   cd ai-service
   mvn spring-boot:run
   ```

## Test Endpoints

### 1. Simple Chat
```bash
curl -X POST http://localhost:8086/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is microservices architecture?"
  }'
```

### 2. Chat with System Prompt
```bash
curl -X POST http://localhost:8086/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Explain polymorphism",
    "systemPrompt": "You are a senior Java instructor. Use simple language and provide code examples.",
    "temperature": 0.7,
    "maxTokens": 500
  }'
```

### 3. Generate Interview Question
```bash
curl -X POST http://localhost:8086/api/v1/ai/interview/question \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Software Engineer",
    "topic": "System Design",
    "difficulty": "Medium"
  }'
```

### 4. Evaluate Interview Answer
```bash
curl -X POST http://localhost:8086/api/v1/ai/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is the difference between REST and GraphQL?",
    "answer": "REST uses multiple endpoints while GraphQL uses a single endpoint. GraphQL allows clients to request exactly what they need.",
    "expectedKeyPoints": "Should mention: Over-fetching/under-fetching, Versioning, Type system, Caching"
  }'
```

### 5. Summarize Email
```bash
curl -X POST http://localhost:8086/api/v1/ai/summarize/email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Interview Invitation - Senior Developer Role",
    "body": "Dear Candidate, We were very impressed with your application for the Senior Developer position. We would like to invite you for a technical interview on Tuesday, December 15th at 2:00 PM PST. The interview will be conducted via Zoom and will last approximately 90 minutes. Please prepare to discuss your experience with microservices, cloud architecture, and system design. Looking forward to speaking with you.",
    "maxLength": 50
  }'
```

### 6. Score Resume
```bash
curl -X POST http://localhost:8086/api/v1/ai/score \
  -H "Content-Type: application/json" \
  -d '{
    "textType": "resume",
    "content": "JOHN DOE\nSoftware Engineer\n\nEXPERIENCE:\nSenior Developer at TechCorp (2020-Present)\n- Built microservices using Spring Boot and Docker\n- Improved API response time by 40%\n- Led team of 5 developers\n\nSKILLS:\nJava, Spring Boot, Docker, Kubernetes, AWS"
  }'
```

### 7. Score Cover Letter
```bash
curl -X POST http://localhost:8086/api/v1/ai/score \
  -H "Content-Type: application/json" \
  -d '{
    "textType": "cover letter",
    "content": "Dear Hiring Manager,\n\nI am writing to express my strong interest in the Senior Software Engineer position at your company. With over 5 years of experience in backend development and a proven track record of delivering scalable solutions, I am confident I can contribute significantly to your team.\n\nIn my current role at TechCorp, I have successfully architected and implemented multiple microservices that handle millions of requests daily. My expertise in Spring Boot, Docker, and Kubernetes has enabled me to build robust, cloud-native applications.\n\nI am particularly excited about this opportunity because your company'\''s focus on innovation aligns perfectly with my passion for cutting-edge technology.\n\nThank you for considering my application.\n\nBest regards,\nJohn Doe"
  }'
```

## Using Postman

Import the following into Postman:

### Chat Endpoint
```json
{
  "name": "GROQ Chat",
  "request": {
    "method": "POST",
    "url": "http://localhost:8086/api/v1/ai/chat",
    "header": [
      {
        "key": "Content-Type",
        "value": "application/json"
      }
    ],
    "body": {
      "mode": "raw",
      "raw": "{\n  \"prompt\": \"Explain Docker in simple terms\",\n  \"systemPrompt\": \"You are a DevOps expert\"\n}"
    }
  }
}
```

### Interview Question Endpoint
```json
{
  "name": "Generate Interview Question",
  "request": {
    "method": "POST",
    "url": "http://localhost:8086/api/v1/ai/interview/question",
    "header": [
      {
        "key": "Content-Type",
        "value": "application/json"
      }
    ],
    "body": {
      "mode": "raw",
      "raw": "{\n  \"role\": \"Software Engineer\",\n  \"topic\": \"Java\",\n  \"difficulty\": \"Hard\"\n}"
    }
  }
}
```

## Advanced Usage

### Conversation with History
```bash
curl -X POST http://localhost:8086/api/v1/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Can you give me an example?",
    "conversationHistory": [
      {
        "role": "system",
        "content": "You are a helpful programming tutor"
      },
      {
        "role": "user",
        "content": "What is polymorphism in Java?"
      },
      {
        "role": "assistant",
        "content": "Polymorphism in Java allows objects to take many forms..."
      }
    ]
  }'
```

### Using Different Models
```bash
# Fast model (llama3-8b-8192)
export GROQ_MODEL="llama3-8b-8192"

# Default model (llama3-70b-8192) - Best quality
export GROQ_MODEL="llama3-70b-8192"

# Long context model (mixtral-8x7b-32768)
export GROQ_MODEL="mixtral-8x7b-32768"
```

## Expected Response Format

All endpoints return:
```json
{
  "success": true,
  "data": {
    "reply": "AI generated response...",
    "model": "llama3-70b-8192",
    "usage": {
      "promptTokens": 25,
      "completionTokens": 150,
      "totalTokens": 175
    },
    "durationMs": 1234
  },
  "message": "Chat completed successfully",
  "timestamp": "2025-12-10T12:00:00Z"
}
```

## Troubleshooting

### "Unauthorized" Error
```bash
# Check if API key is set
echo $GROQ_API_KEY

# Re-export the key
export GROQ_API_KEY="gsk_your_key_here"

# Restart the service
```

### "Connection Refused"
```bash
# Check if service is running
curl http://localhost:8086/ai/health

# Start the service
cd ai-service
mvn spring-boot:run
```

### Rate Limit Exceeded
```bash
# Wait 60 seconds and retry
sleep 60
curl ...
```

## Next Steps

1. Review full documentation: [GROQ_INTEGRATION.md](GROQ_INTEGRATION.md)
2. Check out the code examples in unit tests
3. Explore the Swagger UI: http://localhost:8086/swagger-ui.html
4. Integrate into your application workflow
