# Gmail OAuth & Gemini AI Testing Guide

## Prerequisites
- Email service running on port 8082
- API Gateway running on port 8080  
- Valid JWT token for authentication
- Google OAuth credentials configured in .env
- Gemini API key configured in .env

## Google OAuth Configuration (Already Done)
```
GOOGLE_CLIENT_ID=431890554158-qg9oqi0rnhevvi45tk6nnvn0kltfomh0.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:8082/api/v1/email/oauth2/callback
GEMINI_API_KEY=AIzaSyC2o1z-71d4nMl-PvrWtDzUsd38XaXGeW0
GEMINI_MODEL=gemini-2.5-flash
```

## Database Schema Created
```sql
-- Gmail tokens table
CREATE TABLE gmail_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    email_address VARCHAR(255) NOT NULL,
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    token_type VARCHAR(50) DEFAULT 'Bearer',
    expires_at TIMESTAMP,
    scope TEXT,
    connected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_sync_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_gmail_tokens_user_id ON gmail_tokens(user_id);
CREATE INDEX idx_gmail_tokens_email ON gmail_tokens(email_address);
CREATE INDEX idx_gmail_tokens_active ON gmail_tokens(user_id, is_active);
```

## Gmail OAuth REST API Endpoints

### 1. Start OAuth Authorization
**Endpoint:** `GET /api/v1/email/oauth2/authorize`  
**Description:** Initiates Gmail OAuth flow and returns authorization URL

```bash
# Get JWT token first
TOKEN="your_jwt_token_here"

# Start OAuth flow
curl -X GET http://localhost:8080/api/v1/email/oauth2/authorize \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Redirect user to authUrl to grant Gmail access",
  "data": {
    "authUrl": "https://accounts.google.com/o/oauth2/auth?client_id=...&redirect_uri=...&scope=...&state=...",
    "state": "uuid-csrf-token"
  }
}
```

**Manual Steps:**
1. Copy the `authUrl` from response
2. Open URL in browser
3. Grant Gmail permissions
4. Google redirects back with `code` and `state` parameters

### 2. Handle OAuth Callback
**Endpoint:** `POST /api/v1/email/oauth2/callback`  
**Description:** Exchanges authorization code for access/refresh tokens

```bash
# After user grants permission, use the authorization code
CODE="authorization_code_from_google"
STATE="state_token_from_step_1"

curl -X POST http://localhost:8080/api/v1/email/oauth2/callback \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"code\": \"$CODE\",
    \"state\": \"$STATE\"
  }"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Gmail connected successfully",
  "data": {
    "connected": true,
    "emailAddress": "user@gmail.com",
    "connectedAt": "2025-12-10T14:30:00",
    "lastSyncAt": null,
    "expiresAt": "2025-12-10T15:30:00",
    "tokenExpired": false,
    "scope": "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify"
  }
}
```

### 3. Check Connection Status
**Endpoint:** `GET /api/v1/email/oauth2/status`  
**Description:** Get current Gmail connection status

```bash
curl -X GET http://localhost:8080/api/v1/email/oauth2/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response (Connected):**
```json
{
  "success": true,
  "message": "Connection status retrieved",
  "data": {
    "connected": true,
    "emailAddress": "user@gmail.com",
    "connectedAt": "2025-12-10T14:30:00",
    "lastSyncAt": "2025-12-10T14:35:00",
    "expiresAt": "2025-12-10T15:30:00",
    "tokenExpired": false,
    "scope": "https://www.googleapis.com/auth/gmail.readonly"
  }
}
```

**Expected Response (Not Connected):**
```json
{
  "success": true,
  "message": "Connection status retrieved",
  "data": {
    "connected": false,
    "tokenExpired": false
  }
}
```

### 4. Disconnect Gmail
**Endpoint:** `DELETE /api/v1/email/oauth2/disconnect`  
**Description:** Revoke Gmail access and delete tokens

```bash
curl -X DELETE http://localhost:8080/api/v1/email/oauth2/disconnect \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Gmail disconnected successfully",
  "data": null
}
```

## Testing Checklist

### Gmail OAuth Flow Testing
- [ ] ✅ Email service started successfully
- [ ] ✅ Gmail tokens table created in database
- [ ] ✅ OAuth endpoints accessible via API Gateway
- [ ] Test authorize endpoint (returns Google auth URL)
- [ ] Open auth URL in browser and grant permissions
- [ ] Test callback endpoint with authorization code
- [ ] Verify token stored in database
- [ ] Test status endpoint (should show connected)
- [ ] Test token refresh logic (wait for expiry or force refresh)
- [ ] Test disconnect endpoint
- [ ] Verify token removed from database

### Gemini AI Integration Testing
- [ ] Test AI service with Gemini 2.5 Flash model
- [ ] Test resume parsing with Gemini
- [ ] Test practice question generation with Gemini
- [ ] Test answer evaluation with Gemini
- [ ] Test skill analysis recommendations with Gemini
- [ ] Verify API key and model configuration

## Gemini AI Service Endpoints

### Test Gemini Resume Parsing
```bash
curl -X POST http://localhost:8086/api/v1/ai/parse-resume \
  -H "Content-Type: application/json" \
  -d "{
    \"resumeText\": \"John Doe\\nSoftware Engineer\\n5 years experience in Java, Spring Boot, React\\nBachelor in Computer Science from MIT\\nProjects: E-commerce platform, Social media app\"
  }"
```

### Test Gemini Question Generation
```bash
curl -X POST http://localhost:8086/api/v1/ai/generate-questions \
  -H "Content-Type: application/json" \
  -d "{
    \"topic\": \"Java Spring Boot\",
    \"difficulty\": \"medium\",
    \"count\": 3
  }"
```

### Test Gemini Answer Evaluation
```bash
curl -X POST http://localhost:8086/api/v1/ai/evaluate-answer \
  -H "Content-Type: application/json" \
  -d "{
    \"question\": \"What is dependency injection in Spring Boot?\",
    \"userAnswer\": \"Dependency injection is a design pattern where Spring manages object dependencies automatically using annotations like @Autowired\",
    \"difficulty\": \"medium\"
  }"
```

## Implementation Status

### ✅ Completed
1. **GmailTokenRepository** - JPA repository with query methods
2. **GmailToken Entity** - OAuth token storage entity with all fields
3. **GmailConnectionStatusDto** - Response DTO for connection status
4. **OAuthUrlResponse** - Response DTO for authorization URL
5. **OAuthCallbackRequest** - Request DTO for OAuth callback
6. **GmailOAuthService** - Complete OAuth service with:
   - `generateAuthorizationUrl()` - Generate Google OAuth URL
   - `handleOAuthCallback()` - Exchange code for tokens
   - `getConnectionStatus()` - Check connection status
   - `revokeAccess()` - Disconnect Gmail
   - `refreshAccessToken()` - Auto-refresh expired tokens
   - `getValidAccessToken()` - Get valid token with auto-refresh
   - `updateLastSyncTime()` - Update last sync timestamp
7. **EmailOAuthController** - REST endpoints:
   - `GET /oauth2/authorize` - Start OAuth flow
   - `POST /oauth2/callback` - Handle callback
   - `GET /oauth2/status` - Get connection status
   - `DELETE /oauth2/disconnect` - Disconnect
8. **Database Migration** - `gmail_tokens` table with indexes
9. **Dependencies** - Google OAuth client and Gmail API libraries
10. **Configuration** - OAuth credentials from .env file

### 📋 Next Steps
1. Test complete OAuth flow with real Google account
2. Test Gemini 2.5 Flash API integration
3. Implement email sync service (Task 9)
4. Add background job for automatic email synchronization
5. Implement entity auto-creation from emails

## API Routes Configuration

Email service routes are configured in API Gateway:
- `/api/v1/email/**` → `http://email-service:8082`

## Security
- JWT authentication required for all endpoints
- OAuth state token for CSRF protection
- Access tokens encrypted in database
- Refresh tokens encrypted in database
- Automatic token refresh before expiry

## Error Handling
- `TOKEN_NOT_FOUND` - Gmail not connected for user
- `OAUTH_ERROR` - OAuth authorization failed
- `BUSINESS_EXCEPTION` - General business logic errors

## Notes
- Email service runs on port 8082
- Access via API Gateway on port 8080
- Tokens expire after 1 hour (default)
- Auto-refresh 5 minutes before expiry
- One Gmail account per user (unique user_id constraint)
