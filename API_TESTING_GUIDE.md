# API Testing Guide

## Quick Start

### 1. Import Postman Collection
1. Open Postman
2. Click **Import** button
3. Select `Job_Search_AI_Assistant_API.postman_collection.json`
4. Collection will be imported with all endpoints

### 2. Test Phase 1 - Authentication

**Step 1: Register a new user**
- Request: `POST /api/v1/auth/register`
- Tokens will be automatically saved to collection variables

**Step 2: Login**
- Request: `POST /api/v1/auth/login`
- Access token and refresh token will be saved automatically

**Step 3: Get Profile**
- Request: `GET /api/v1/auth/profile`
- Uses saved access token automatically

**Step 4: Update Profile**
- Request: `PUT /api/v1/auth/profile`
- Modify user details

**Step 5: Refresh Token**
- Request: `POST /api/v1/auth/refresh`
- Get new access token using refresh token

### 3. Test Phase 2 - AI Service

**Email Classification:**
- `POST /api/v1/ai/email/classify` - Check if email is job-related
- `POST /api/v1/ai/email/categorize` - Categorize job email
- `POST /api/v1/ai/email/extract` - Extract structured data
- `POST /api/v1/ai/email/generate-reply` - Generate AI reply

**Resume & Job Analysis:**
- `POST /api/v1/ai/resume/summary` - Generate resume summary
- `POST /api/v1/ai/job/analyze` - Analyze job description

### 4. Test Phase 2 - Email Integration

**Step 1: Connect Gmail**
- Request: `GET /api/v1/email/oauth2/authorize`
- Copy the authorization URL from response
- Open in browser and complete OAuth flow

**Step 2: View Connected Accounts**
- Request: `GET /api/v1/email/accounts`

**Step 3: Sync Emails**
- Request: `POST /api/v1/email/sync`

**Step 4: View Job Emails**
- Request: `GET /api/v1/email/job-emails`
- Request: `GET /api/v1/email/category/INTERVIEW`

## Service URLs

- **Auth Service**: http://localhost:8081
- **AI Service**: http://localhost:8086
- **Email Service**: http://localhost:8082

## Collection Variables

The collection automatically manages these variables:
- `access_token` - JWT access token (auto-saved after login/register)
- `refresh_token` - JWT refresh token (auto-saved)
- `user_id` - Current user ID (auto-saved)

## Health Checks

Before testing, verify all services are running:
- Auth Service: http://localhost:8081/actuator/health
- AI Service: http://localhost:8086/actuator/health
- Email Service: http://localhost:8082/actuator/health

Expected response: `{"status":"UP"}`

## Testing Flow

### Complete Test Sequence:

1. **Health Checks** - Verify all services are UP
2. **Register** - Create new user account
3. **Login** - Get authentication tokens
4. **Get Profile** - Verify user data
5. **AI Classification** - Test email classification
6. **AI Categorization** - Test email categorization
7. **AI Extraction** - Test data extraction
8. **Gmail OAuth** - Connect Gmail account
9. **Sync Emails** - Trigger email synchronization
10. **View Job Emails** - Check synchronized emails

## Notes

- All authenticated endpoints automatically use the saved `access_token`
- If token expires, use the **Refresh Token** endpoint
- For Gmail OAuth, you need valid Google OAuth credentials in `.env` file
- AI endpoints require valid Gemini API key in `.env` file

## Troubleshooting

**401 Unauthorized:**
- Token expired - use Refresh Token endpoint
- Not logged in - use Login endpoint first

**503 Service Unavailable:**
- Service not running - check `docker compose ps`
- Database not ready - wait a few seconds and retry

**AI Service Errors:**
- Check Gemini API key in `.env` file
- Verify API quota not exceeded

**Email Service Errors:**
- Verify Google OAuth credentials
- Check Gmail API is enabled in Google Cloud Console
