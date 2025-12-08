# Setup and Testing Guide - Phase 1 & 2

**Purpose:** Complete setup and testing instructions for Phase 1 (Foundation) and Phase 2 (Email Integration)  
**Last Updated:** 2025-12-08

---

## Prerequisites

### Required Software
- ✅ Java 21 (JDK)
- ✅ Maven 3.8+
- ✅ Docker Desktop
- ✅ Node.js 18+ and npm
- ✅ Git

### Verify Installation
```bash
java -version    # Should show Java 21
mvn -version     # Should show Maven 3.8+
docker --version # Should show Docker 20+
node --version   # Should show Node 18+
npm --version    # Should show npm 9+
```

---

## Part 1: Google Cloud OAuth Setup (Required for Phase 2)

### Step 1: Create Google Cloud Project

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create New Project**
   - Click "Select a project" dropdown at the top
   - Click "NEW PROJECT"
   - Project name: `job-search-assistant`
   - Click "CREATE"

3. **Enable Required APIs**
   - Go to "APIs & Services" > "Library"
   - Search and enable:
     - **Gmail API**
     - **Google+ API** (for user info)
     - **Generative Language API** (for Gemini)

### Step 2: Create OAuth 2.0 Credentials

1. **Configure OAuth Consent Screen**
   - Go to "APIs & Services" > "OAuth consent screen"
   - User Type: Select "External"
   - Click "CREATE"
   
   **App Information:**
   - App name: `Job Search AI Assistant`
   - User support email: Your email
   - Developer contact: Your email
   - Click "SAVE AND CONTINUE"
   
   **Scopes:**
   - Click "ADD OR REMOVE SCOPES"
   - Add these scopes:
     - `https://www.googleapis.com/auth/gmail.readonly`
     - `https://www.googleapis.com/auth/gmail.modify`
     - `https://www.googleapis.com/auth/userinfo.email`
     - `https://www.googleapis.com/auth/userinfo.profile`
   - Click "UPDATE" then "SAVE AND CONTINUE"
   
   **Test Users:**
   - Click "ADD USERS"
   - Add your Gmail address
   - Click "SAVE AND CONTINUE"

2. **Create OAuth Client ID**
   - Go to "APIs & Services" > "Credentials"
   - Click "CREATE CREDENTIALS" > "OAuth client ID"
   - Application type: "Web application"
   - Name: `Job Search Assistant Web Client`
   
   **Authorized redirect URIs:**
   - Add: `http://localhost:8080/api/v1/email/oauth2/callback`
   - Add: `http://localhost:3000/oauth/callback` (for frontend)
   
   - Click "CREATE"
   - **IMPORTANT:** Copy the Client ID and Client Secret
   - Save them securely!

### Step 3: Get Gemini API Key

1. **Go to Google AI Studio**
   - Visit: https://makersuite.google.com/app/apikey
   - Or: https://aistudio.google.com/app/apikey

2. **Create API Key**
   - Click "Create API Key"
   - Select your project: `job-search-assistant`
   - Click "Create API key in existing project"
   - **IMPORTANT:** Copy the API key
   - Save it securely!

---

## Part 2: Project Setup

### Step 1: Clone and Setup Environment

```bash
# Navigate to project directory
cd /Users/shalini/shaliniProjects/JobSearchAIAssistant

# Copy environment template
cp .env.example .env

# Edit .env file with your credentials
nano .env  # or use your preferred editor
```

### Step 2: Configure .env File

Update the `.env` file with your Google credentials:

```bash
# Database Configuration
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=job_assistant
POSTGRES_USER=jobassistant
POSTGRES_PASSWORD=changeme_secure_password

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=changeme_redis_password

# RabbitMQ Configuration
RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USERNAME=admin
RABBITMQ_PASSWORD=changeme_rabbitmq_password

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_minimum_256_bits_for_hs256_algorithm_here
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_EXPIRATION_MS=604800000

# Google OAuth (REPLACE WITH YOUR VALUES)
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID_HERE.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET_HERE
GOOGLE_REDIRECT_URI=http://localhost:8080/api/v1/email/oauth2/callback

# Gemini AI (REPLACE WITH YOUR VALUE)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
GEMINI_MODEL=gemini-1.5-flash

# Encryption Key (Generate a random 32+ character string)
ENCRYPTION_SECRET_KEY=your_32_character_encryption_key_minimum_length_required_here

# Service URLs
AI_SERVICE_URL=http://localhost:8086
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

**Generate Secure Keys:**
```bash
# Generate JWT Secret (macOS/Linux)
openssl rand -base64 64

# Generate Encryption Key
openssl rand -base64 32
```

---

## Part 3: Build and Start Services

### Step 1: Start Infrastructure (Docker)

```bash
# Start PostgreSQL, Redis, RabbitMQ
docker-compose up -d postgres redis rabbitmq

# Verify containers are running
docker ps

# Check logs
docker-compose logs postgres
docker-compose logs redis
docker-compose logs rabbitmq
```

**Expected Output:**
```
NAME                          STATUS    PORTS
job-assistant-postgres        Up        0.0.0.0:5432->5432/tcp
job-assistant-redis           Up        0.0.0.0:6379->6379/tcp
job-assistant-rabbitmq        Up        0.0.0.0:5672->5672/tcp, 0.0.0.0:15672->15672/tcp
```

### Step 2: Build All Services

```bash
# Build parent project and all modules
mvn clean install -DskipTests

# This will build:
# - common module
# - auth-service
# - ai-service
# - email-service
```

**Expected Output:**
```
[INFO] BUILD SUCCESS
[INFO] Total time: XX s
```

### Step 3: Start Backend Services

**Terminal 1 - Auth Service:**
```bash
cd auth-service
mvn spring-boot:run
```

Wait for: `Started AuthServiceApplication in X seconds`

**Terminal 2 - AI Service:**
```bash
cd ai-service
mvn spring-boot:run
```

Wait for: `Started AiServiceApplication in X seconds`

**Terminal 3 - Email Service:**
```bash
cd email-service
mvn spring-boot:run
```

Wait for: `Started EmailServiceApplication in X seconds`

### Step 4: Start Frontend

**Terminal 4 - Frontend:**
```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

Wait for: `Local: http://localhost:3000/`

---

## Part 4: Testing Phase 1 (Foundation)

### Test 1: Database Connection

```bash
# Connect to PostgreSQL
docker exec -it job-assistant-postgres psql -U jobassistant -d job_assistant

# Verify tables exist
\dt

# Should show 14 tables:
# users, email_accounts, companies, job_opportunities, applications,
# interactions, interviews, tasks, resumes, practice_sessions,
# practice_questions, practice_answers, user_insights, user_settings

# Check seed data
SELECT * FROM users;
SELECT * FROM companies;

# Exit
\q
```

### Test 2: Redis Connection

```bash
# Connect to Redis
docker exec -it job-assistant-redis redis-cli

# Authenticate
AUTH changeme_redis_password

# Test
PING
# Should return: PONG

# Exit
exit
```

### Test 3: RabbitMQ Management UI

1. Open browser: http://localhost:15672
2. Login:
   - Username: `admin`
   - Password: `changeme_rabbitmq_password`
3. Verify dashboard loads

### Test 4: Auth Service

**Test Registration:**
```bash
curl -X POST http://localhost:8081/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "SecurePass123",
    "fullName": "Test User",
    "currentRole": "Software Engineer",
    "yearsOfExperience": 5
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 2,
      "email": "testuser@example.com",
      "fullName": "Test User"
    }
  }
}
```

**Test Login:**
```bash
curl -X POST http://localhost:8081/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

**Test Swagger UI:**
- Open: http://localhost:8081/swagger-ui.html
- Verify API documentation loads

### Test 5: AI Service

```bash
# Test health endpoint
curl http://localhost:8086/actuator/health

# Expected: {"status":"UP"}
```

**Test Swagger UI:**
- Open: http://localhost:8086/swagger-ui.html

### Test 6: Frontend

1. **Open Browser:** http://localhost:3000
2. **Test Login:**
   - Email: `test@example.com`
   - Password: `Test@1234`
   - Click "Sign In"
3. **Verify Dashboard Loads**
   - Should see stats cards
   - Should see quick actions
   - Should see features overview

---

## Part 5: Testing Phase 2 (Email Integration)

### Test 1: Email Service Health

```bash
# Test health endpoint
curl http://localhost:8082/actuator/health

# Expected: {"status":"UP"}
```

**Test Swagger UI:**
- Open: http://localhost:8082/swagger-ui.html
- Verify email endpoints are documented

### Test 2: Gmail OAuth Flow (Frontend)

1. **Navigate to Email Settings**
   - Click "Connect Email" button on dashboard
   - Or go to: http://localhost:3000/email-settings

2. **Connect Gmail**
   - Click "Connect Gmail" button
   - Should open Google OAuth popup
   - Select your Google account
   - Grant permissions
   - Should redirect back

3. **Verify Account Connected**
   - Should see your email listed
   - Status should be "Active" (green checkmark)

### Test 3: Manual Email Sync

1. **Trigger Sync**
   - Click the refresh icon next to your email account
   - Should see spinning animation
   - Wait for completion

2. **Check Logs**
   ```bash
   # In email-service terminal, you should see:
   # "Starting email sync for account: your@gmail.com"
   # "Fetched X messages from Gmail"
   # "Email sync completed"
   ```

### Test 4: View Classified Emails

1. **Navigate to Email Inbox**
   - Click "View Emails" on dashboard
   - Or go to: http://localhost:3000/emails

2. **Verify Emails Display**
   - Should see list of job-related emails
   - Each email should have:
     - Sender name and email
     - Category badge (if classified)
     - Subject line
     - Body preview
     - Received time

3. **Test Filters**
   - Click different category tabs
   - Verify filtering works

4. **Test Search**
   - Type in search box
   - Verify results filter

5. **Test Pagination**
   - If >20 emails, verify pagination works

### Test 5: AI Classification (Backend)

```bash
# Test classification endpoint
curl -X POST http://localhost:8086/ai/email/classify \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Interview Invitation - Google",
    "body": "We would like to invite you for an interview"
  }'

# Expected: {"success":true,"data":true}
```

```bash
# Test categorization
curl -X POST http://localhost:8086/ai/email/categorize \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Interview Invitation - Google",
    "body": "We would like to invite you for an interview"
  }'

# Expected: {"success":true,"data":"INTERVIEW"}
```

### Test 6: Scheduled Sync

1. **Wait 30 Minutes**
   - Scheduler should trigger automatically

2. **Check Logs**
   ```bash
   # In email-service terminal:
   # "Starting scheduled email sync"
   # "Found X active email accounts"
   # "Syncing account: your@gmail.com"
   ```

---

## Part 6: Verification Checklist

### Phase 1 Verification ✅
- [ ] PostgreSQL running and accessible
- [ ] Redis running and accessible
- [ ] RabbitMQ running with management UI
- [ ] All 14 database tables created
- [ ] Seed data loaded
- [ ] Auth Service running on port 8081
- [ ] AI Service running on port 8086
- [ ] User registration works
- [ ] User login works
- [ ] JWT tokens generated
- [ ] Frontend loads at localhost:3000
- [ ] Login page works
- [ ] Dashboard displays correctly

### Phase 2 Verification ✅
- [ ] Email Service running on port 8082
- [ ] Gmail OAuth flow completes successfully
- [ ] Email account connected and stored
- [ ] Tokens encrypted in database
- [ ] Manual sync fetches emails
- [ ] Emails stored in database
- [ ] AI classification works
- [ ] Emails categorized correctly
- [ ] Email inbox displays emails
- [ ] Category filters work
- [ ] Search functionality works
- [ ] Pagination works
- [ ] Extracted data displays
- [ ] Scheduled sync runs automatically

---

## Troubleshooting

### Issue: Docker containers won't start
```bash
# Check Docker is running
docker ps

# Restart Docker Desktop
# Then try again:
docker-compose up -d postgres redis rabbitmq
```

### Issue: Port already in use
```bash
# Find process using port (example: 8081)
lsof -i :8081

# Kill process
kill -9 <PID>
```

### Issue: Maven build fails
```bash
# Clean and rebuild
mvn clean install -DskipTests

# If still fails, check Java version
java -version  # Must be Java 21
```

### Issue: OAuth redirect not working
1. Verify redirect URI in Google Cloud Console matches exactly:
   - `http://localhost:8080/api/v1/email/oauth2/callback`
2. Check `.env` file has correct `GOOGLE_REDIRECT_URI`
3. Restart Email Service after changing `.env`

### Issue: Emails not syncing
1. Check Gmail API is enabled in Google Cloud
2. Verify OAuth token not expired
3. Check email-service logs for errors
4. Verify AI Service is running (classification depends on it)

### Issue: Frontend can't connect to backend
1. Verify all backend services are running
2. Check `VITE_API_BASE_URL` in `.env`
3. Restart frontend: `npm run dev`

---

## Database Queries for Verification

```sql
-- Check users
SELECT id, email, full_name, created_at FROM users;

-- Check email accounts
SELECT id, user_id, email_address, is_active, last_sync_at 
FROM email_accounts;

-- Check emails
SELECT id, from_address, subject, is_job_related, category, received_at 
FROM emails 
ORDER BY received_at DESC 
LIMIT 10;

-- Check email classification stats
SELECT 
  category, 
  COUNT(*) as count 
FROM emails 
WHERE is_job_related = true 
GROUP BY category;
```

---

## Next Steps After Testing

Once all tests pass:

1. **Document any issues found**
2. **Take screenshots of working features**
3. **Update progress tracking files**
4. **Ready to proceed to Phase 3**

---

**Testing Guide Maintained By:** Development Team  
**Last Updated:** 2025-12-08
