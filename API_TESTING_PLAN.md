# 🧪 API Testing Plan - Job Search AI Assistant

**Last Updated:** December 10, 2025  
**Purpose:** Comprehensive API testing with real-time dashboard for metrics and results  
**Tools:** Postman, Newman, Custom HTML Dashboard

---

## 📊 Overview

This document outlines the complete API testing strategy including:
1. Manual testing with Postman
2. Automated testing with Newman CLI
3. Real-time dashboard for test results and metrics
4. CI/CD integration

---

## 🎯 Testing Objectives

### Functional Testing
- ✅ Verify all API endpoints work as expected
- ✅ Validate request/response formats
- ✅ Test error handling and edge cases
- ✅ Verify business logic correctness

### Non-Functional Testing
- ✅ Performance testing (response times)
- ✅ Load testing (concurrent requests)
- ✅ Security testing (authentication, authorization)
- ✅ Data validation testing

### Integration Testing
- ✅ Service-to-service communication
- ✅ Database transactions
- ✅ AI service integration
- ✅ Email service integration

---

## 📋 Test Scope

### Phase 1: Authentication Service (auth-service)
**Base URL:** `http://localhost:8081/api/v1/auth`

#### TC-AUTH-001: User Registration
**Endpoint:** `POST /register`

**Test Cases:**
1. **Positive Case - Valid Registration**
   - Input:
     ```json
     {
       "email": "test@example.com",
       "password": "SecurePass123!",
       "fullName": "Test User"
     }
     ```
   - Expected: 201 Created, returns `{ accessToken, refreshToken, user }`
   - Response Time: < 500ms

2. **Negative Case - Duplicate Email**
   - Input: Same email as above
   - Expected: 400 Bad Request, error message

3. **Negative Case - Invalid Email Format**
   - Input: `{ "email": "invalid-email", ... }`
   - Expected: 400 Bad Request

4. **Negative Case - Weak Password**
   - Input: `{ "password": "123", ... }`
   - Expected: 400 Bad Request

5. **Negative Case - Missing Required Fields**
   - Input: `{ "email": "test@test.com" }`
   - Expected: 400 Bad Request

#### TC-AUTH-002: User Login
**Endpoint:** `POST /login`

**Test Cases:**
1. **Positive Case - Valid Login**
   - Input: `{ "email": "test@example.com", "password": "SecurePass123!" }`
   - Expected: 200 OK, returns tokens
   - Response Time: < 300ms

2. **Negative Case - Wrong Password**
   - Expected: 401 Unauthorized

3. **Negative Case - Non-existent User**
   - Expected: 401 Unauthorized

4. **Negative Case - Missing Credentials**
   - Expected: 400 Bad Request

#### TC-AUTH-003: Get Profile
**Endpoint:** `GET /profile`

**Test Cases:**
1. **Positive Case - Valid Token**
   - Headers: `Authorization: Bearer {valid_token}`
   - Expected: 200 OK, returns user profile
   - Response Time: < 200ms

2. **Negative Case - No Token**
   - Expected: 401 Unauthorized

3. **Negative Case - Invalid Token**
   - Expected: 401 Unauthorized

4. **Negative Case - Expired Token**
   - Expected: 401 Unauthorized

#### TC-AUTH-004: Update Profile
**Endpoint:** `PUT /profile`

**Test Cases:**
1. **Positive Case - Update All Fields**
   - Input:
     ```json
     {
       "fullName": "Updated Name",
       "phone": "+1234567890",
       "currRole": "Software Engineer",
       "yearsOfExperience": 5,
       "preferredLocations": ["New York", "Remote"],
       "expectedCtc": 120000
     }
     ```
   - Expected: 200 OK, returns updated profile

2. **Positive Case - Partial Update**
   - Input: `{ "fullName": "New Name" }`
   - Expected: 200 OK

3. **Negative Case - Invalid Data Types**
   - Expected: 400 Bad Request

#### TC-AUTH-005: Refresh Token
**Endpoint:** `POST /refresh`

**Test Cases:**
1. **Positive Case - Valid Refresh Token**
   - Input: `{ "refreshToken": "{valid_refresh_token}" }`
   - Expected: 200 OK, returns new tokens

2. **Negative Case - Invalid Refresh Token**
   - Expected: 401 Unauthorized

3. **Negative Case - Expired Refresh Token**
   - Expected: 401 Unauthorized

#### TC-AUTH-006: Logout
**Endpoint:** `POST /logout`

**Test Cases:**
1. **Positive Case - Valid Logout**
   - Expected: 200 OK
   - Verify: Token is blacklisted

---

### Phase 2: AI Service (ai-service)
**Base URL:** `http://localhost:8086/ai`

#### TC-AI-001: Email Classification
**Endpoint:** `POST /email/classify`

**Test Cases:**
1. **Positive Case - Job-related Email**
   - Input:
     ```json
     {
       "subject": "Software Engineer Position at TechCorp",
       "body": "We are hiring for a Software Engineer role..."
     }
     ```
   - Expected: 200 OK, `{ isJobRelated: true, confidence: 0.95 }`

2. **Positive Case - Non-job Email**
   - Input: Personal email content
   - Expected: `{ isJobRelated: false }`

3. **Negative Case - Empty Email**
   - Expected: 400 Bad Request

#### TC-AI-002: Email Categorization
**Endpoint:** `POST /email/categorize`

**Test Cases:**
1. **JD/Opportunity Email**
   - Expected: `{ category: "JD" }`

2. **Interview Email**
   - Expected: `{ category: "INTERVIEW" }`

3. **Offer Email**
   - Expected: `{ category: "OFFER" }`

4. **Rejection Email**
   - Expected: `{ category: "REJECTION" }`

#### TC-AI-003: Data Extraction
**Endpoint:** `POST /email/extract`

**Test Cases:**
1. **Extract Company and Role**
   - Expected: Returns structured data with company, role, location, CTC, etc.

2. **Extract Interview Details**
   - Expected: Returns date, time, mode, meeting link

3. **Extract Action Items**
   - Expected: Returns list of required actions

---

### Phase 3: Email Service (email-service)
**Base URL:** `http://localhost:8082/api/v1/email`

#### TC-EMAIL-001: Gmail OAuth
**Endpoint:** `GET /oauth2/authorize`

**Test Cases:**
1. **Generate Authorization URL**
   - Expected: 200 OK, returns Google OAuth URL

#### TC-EMAIL-002: OAuth Callback
**Endpoint:** `POST /oauth2/callback`

**Test Cases:**
1. **Valid Authorization Code**
   - Input: `{ "code": "{auth_code}" }`
   - Expected: 200 OK, tokens stored

2. **Invalid Code**
   - Expected: 400 Bad Request

#### TC-EMAIL-003: List Connected Accounts
**Endpoint:** `GET /accounts`

**Test Cases:**
1. **User with Accounts**
   - Expected: 200 OK, returns array of accounts

2. **User without Accounts**
   - Expected: 200 OK, returns empty array

#### TC-EMAIL-004: Sync Emails
**Endpoint:** `POST /sync`

**Test Cases:**
1. **First Sync**
   - Expected: 200 OK, returns sync status

2. **Incremental Sync**
   - Expected: Only new emails fetched

3. **No New Emails**
   - Expected: 200 OK, no emails added

#### TC-EMAIL-005: List Emails
**Endpoint:** `GET /email`

**Test Cases:**
1. **All Emails**
   - Expected: 200 OK, paginated results

2. **Filter by Category**
   - Query: `?category=INTERVIEW`
   - Expected: Only interview emails

3. **Filter by Job-related**
   - Query: `?jobRelated=true`
   - Expected: Only job-related emails

---

### Phase 4: Application Service (application-service)
**Base URL:** `http://localhost:8083/api/v1`

#### TC-APP-001: Companies CRUD

**Create Company**
- `POST /companies`
- Input:
  ```json
  {
    "name": "TechCorp",
    "website": "https://techcorp.com",
    "industry": "Technology",
    "size": "1000-5000",
    "location": "San Francisco, CA"
  }
  ```
- Expected: 201 Created

**List Companies**
- `GET /companies`
- Expected: 200 OK, paginated list

**Get Company**
- `GET /companies/{id}`
- Expected: 200 OK, company details

**Update Company**
- `PUT /companies/{id}`
- Expected: 200 OK

**Delete Company**
- `DELETE /companies/{id}`
- Expected: 204 No Content

#### TC-APP-002: Job Opportunities CRUD

**Create Job**
- `POST /jobs`
- Input:
  ```json
  {
    "companyId": 1,
    "title": "Senior Software Engineer",
    "description": "Full job description...",
    "location": "Remote",
    "jobType": "Full-time",
    "ctcMin": 100000,
    "ctcMax": 150000,
    "skillsRequired": ["Java", "Spring Boot", "React"],
    "experienceRequired": "5-7 years",
    "source": "LinkedIn"
  }
  ```
- Expected: 201 Created

**List Jobs**
- `GET /jobs`
- With filters: `?location=Remote&ctcMin=100000`
- Expected: 200 OK

**Search Jobs**
- `GET /jobs/search?query=Spring Boot`
- Expected: 200 OK, relevant results

#### TC-APP-003: Applications CRUD

**Create Application**
- `POST /applications`
- Input:
  ```json
  {
    "jobOpportunityId": 1,
    "status": "APPLIED",
    "appliedDate": "2025-12-10",
    "recruiterName": "John Doe",
    "recruiterEmail": "john@techcorp.com",
    "notes": "Applied via LinkedIn"
  }
  ```
- Expected: 201 Created

**List Applications**
- `GET /applications`
- With filters: `?status=APPLIED`
- Expected: 200 OK

**Get Application with Timeline**
- `GET /applications/{id}`
- Expected: Full details with interactions

**Update Application Status**
- `PATCH /applications/{id}/status`
- Input: `{ "status": "TECHNICAL" }`
- Expected: 200 OK

**Get Application Statistics**
- `GET /applications/stats`
- Expected: Count by status

#### TC-APP-004: Interactions

**Add Interaction**
- `POST /applications/{id}/interactions`
- Input:
  ```json
  {
    "interactionType": "EMAIL",
    "direction": "INBOUND",
    "subject": "Interview Schedule",
    "content": "Email content...",
    "occurredAt": "2025-12-10T10:00:00Z"
  }
  ```
- Expected: 201 Created

**List Interactions**
- `GET /applications/{id}/interactions`
- Expected: Chronological list

#### TC-APP-005: Interviews

**Schedule Interview**
- `POST /applications/{id}/interviews`
- Input:
  ```json
  {
    "interviewType": "TECHNICAL",
    "scheduledAt": "2025-12-15T14:00:00Z",
    "durationMinutes": 60,
    "mode": "VIDEO",
    "meetingLink": "https://zoom.us/j/123456789",
    "interviewerName": "Jane Smith",
    "interviewerEmail": "jane@techcorp.com"
  }
  ```
- Expected: 201 Created

**List Upcoming Interviews**
- `GET /interviews/upcoming`
- Expected: Future interviews only

**Update Interview**
- `PUT /interviews/{id}`
- Expected: 200 OK

**Cancel Interview**
- `PATCH /interviews/{id}/status`
- Input: `{ "status": "CANCELLED" }`
- Expected: 200 OK

---

### Phase 5: Task Service (task-service)
**Base URL:** `http://localhost:8084/api/v1`

#### TC-TASK-001: Tasks CRUD

**Create Task**
- `POST /tasks`
- Input:
  ```json
  {
    "applicationId": 1,
    "title": "Prepare for technical interview",
    "description": "Review system design concepts",
    "taskType": "INTERVIEW_PREP",
    "priority": "HIGH",
    "dueDate": "2025-12-14"
  }
  ```
- Expected: 201 Created

**List Tasks**
- `GET /tasks`
- Filters: `?status=pending&priority=HIGH`
- Expected: 200 OK

**Get Today's Tasks**
- `GET /tasks/today`
- Expected: Tasks due today

**Get Overdue Tasks**
- `GET /tasks/overdue`
- Expected: Past due tasks

**Complete Task**
- `PATCH /tasks/{id}/complete`
- Expected: 200 OK, `completedAt` set

#### TC-TASK-002: Dashboard

**Get Dashboard Summary**
- `GET /dashboard/summary`
- Expected:
  ```json
  {
    "activeApplications": 15,
    "upcomingInterviews": 3,
    "pendingTasks": 7,
    "offers": 2,
    "recentActivity": [...],
    "aiSummary": "You have 3 interviews this week..."
  }
  ```

**Get Next Day Plan**
- `GET /dashboard/next-day-plan`
- Expected: Prioritized task list for tomorrow

---

### Phase 6: Interview Coach Service (coach-service)
**Base URL:** `http://localhost:8085/api/v1/coach`

#### TC-COACH-001: Resume Management

**Upload Resume**
- `POST /resume/upload`
- Content-Type: `multipart/form-data`
- Expected: 201 Created, parsed content

**List Resumes**
- `GET /resume`
- Expected: User's resumes

**Set Primary Resume**
- `PUT /resume/{id}/set-primary`
- Expected: 200 OK

#### TC-COACH-002: Practice Sessions

**Start Session**
- `POST /sessions`
- Input:
  ```json
  {
    "sessionName": "Java Backend Practice",
    "topic": "System Design",
    "difficulty": "MEDIUM"
  }
  ```
- Expected: 201 Created, session ID

**Get Next Question**
- `POST /sessions/{id}/questions`
- Expected: Generated question

**Submit Answer**
- `POST /sessions/{id}/answer`
- Input:
  ```json
  {
    "questionId": 1,
    "answer": "My answer text..."
  }
  ```
- Expected: Evaluation with score, strengths, weaknesses

**Complete Session**
- `PATCH /sessions/{id}/complete`
- Expected: Session summary

---

## 📊 Test Metrics & Dashboard

### Key Metrics to Track

1. **Pass Rate**
   - Total tests passed / Total tests run
   - Target: > 95%

2. **Response Time**
   - Average response time per endpoint
   - 95th percentile response time
   - Target: < 500ms for most endpoints

3. **Error Rate**
   - 4xx errors (client errors)
   - 5xx errors (server errors)
   - Target: < 1%

4. **Coverage**
   - Number of endpoints tested
   - Scenarios covered per endpoint
   - Target: 100% endpoint coverage

5. **Data Validation**
   - Schema validation pass rate
   - Data type validation
   - Target: 100%

### Dashboard Structure

The HTML dashboard will display:

#### 1. Summary Section
```
┌─────────────────────────────────────────────────┐
│  TEST EXECUTION SUMMARY                         │
├─────────────────────────────────────────────────┤
│  Total Tests: 247                               │
│  Passed: 235 (95.1%)                            │
│  Failed: 12 (4.9%)                              │
│  Skipped: 0                                     │
│  Duration: 45.3 seconds                         │
│  Status: ⚠️ NEEDS ATTENTION                     │
└─────────────────────────────────────────────────┘
```

#### 2. Service-wise Results
```
┌─────────────────────────────────────────────────┐
│  SERVICE BREAKDOWN                              │
├─────────────────────────────────────────────────┤
│  ✅ Auth Service        45/45 (100%)  ⚡ 234ms  │
│  ✅ AI Service          38/40 (95%)   ⚡ 1.2s   │
│  ⚠️  Email Service      25/30 (83%)   ⚡ 456ms  │
│  ❌ Application Service 40/50 (80%)   ⚡ 389ms  │
│  ✅ Task Service        32/32 (100%)  ⚡ 201ms  │
│  ⚠️  Coach Service      35/40 (87%)   ⚡ 678ms  │
└─────────────────────────────────────────────────┘
```

#### 3. Performance Metrics
```
┌─────────────────────────────────────────────────┐
│  PERFORMANCE METRICS                            │
├─────────────────────────────────────────────────┤
│  Average Response Time: 423ms                   │
│  95th Percentile: 1.1s                          │
│  Slowest Endpoint: POST /ai/email/extract (2.3s)│
│  Fastest Endpoint: GET /auth/profile (89ms)     │
└─────────────────────────────────────────────────┘
```

#### 4. Failed Tests Detail
```
┌─────────────────────────────────────────────────────────────┐
│  FAILED TESTS (12)                                          │
├─────────────────────────────────────────────────────────────┤
│  ❌ TC-APP-003: Create Application - Missing Company        │
│     Expected: 201 Created                                   │
│     Actual: 500 Internal Server Error                       │
│     Error: NullPointerException at ApplicationService:42    │
│     Request: POST /applications                             │
│     Body: { jobOpportunityId: null, ... }                   │
│  ────────────────────────────────────────────────────────── │
│  ❌ TC-EMAIL-004: Sync Emails - Rate Limit                  │
│     Expected: 200 OK                                        │
│     Actual: 429 Too Many Requests                           │
│  ────────────────────────────────────────────────────────── │
│  ... (show all 12 failures)                                 │
└─────────────────────────────────────────────────────────────┘
```

#### 5. Request/Response Examples
```
┌─────────────────────────────────────────────────────────────┐
│  REQUEST/RESPONSE SAMPLES                                   │
├─────────────────────────────────────────────────────────────┤
│  ✅ POST /api/v1/applications                               │
│                                                             │
│  Request Body:                                              │
│  {                                                          │
│    "jobOpportunityId": 1,                                   │
│    "status": "APPLIED",                                     │
│    "appliedDate": "2025-12-10"                              │
│  }                                                          │
│                                                             │
│  Response (201 Created):                                    │
│  {                                                          │
│    "data": {                                                │
│      "id": 42,                                              │
│      "userId": 1,                                           │
│      "status": "APPLIED",                                   │
│      "createdAt": "2025-12-10T10:30:00Z"                    │
│    }                                                        │
│  }                                                          │
│                                                             │
│  Response Time: 234ms                                       │
│  Status: ✅ PASS                                            │
└─────────────────────────────────────────────────────────────┘
```

#### 6. Charts and Graphs
- Response time distribution (histogram)
- Pass/Fail trend over time (line chart)
- Service-wise breakdown (pie chart)
- Error types distribution (bar chart)

---

## 🛠️ Implementation

### Dashboard HTML Template

**File:** `test-dashboard-template.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Test Results Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
        }
        
        .header {
            background: white;
            border-radius: 12px;
            padding: 30px;
            margin-bottom: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .header h1 {
            color: #2d3748;
            margin-bottom: 10px;
        }
        
        .header .meta {
            color: #718096;
            font-size: 14px;
        }
        
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .stat-card {
            background: white;
            border-radius: 12px;
            padding: 25px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .stat-card .label {
            color: #718096;
            font-size: 14px;
            margin-bottom: 8px;
        }
        
        .stat-card .value {
            font-size: 32px;
            font-weight: bold;
            color: #2d3748;
        }
        
        .stat-card .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            margin-top: 8px;
        }
        
        .badge.success {
            background: #c6f6d5;
            color: #22543d;
        }
        
        .badge.warning {
            background: #feebc8;
            color: #7c2d12;
        }
        
        .badge.error {
            background: #fed7d7;
            color: #742a2a;
        }
        
        .service-section {
            background: white;
            border-radius: 12px;
            padding: 25px;
            margin-bottom: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .service-section h2 {
            color: #2d3748;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 2px solid #e2e8f0;
        }
        
        .service-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 15px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin-bottom: 10px;
            transition: all 0.3s;
        }
        
        .service-item:hover {
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            transform: translateY(-2px);
        }
        
        .service-name {
            font-weight: 600;
            color: #2d3748;
        }
        
        .service-stats {
            display: flex;
            gap: 20px;
            align-items: center;
        }
        
        .progress-bar {
            width: 200px;
            height: 8px;
            background: #e2e8f0;
            border-radius: 4px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #48bb78, #38a169);
            transition: width 0.5s ease;
        }
        
        .failed-tests {
            background: white;
            border-radius: 12px;
            padding: 25px;
            margin-bottom: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .test-failure {
            border-left: 4px solid #f56565;
            background: #fff5f5;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 4px;
        }
        
        .test-failure .title {
            font-weight: 600;
            color: #742a2a;
            margin-bottom: 8px;
        }
        
        .test-failure .details {
            font-family: 'Courier New', monospace;
            font-size: 13px;
            color: #4a5568;
            background: white;
            padding: 10px;
            border-radius: 4px;
            margin-top: 8px;
        }
        
        .charts-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .chart-card {
            background: white;
            border-radius: 12px;
            padding: 25px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .chart-card h3 {
            color: #2d3748;
            margin-bottom: 20px;
        }
        
        .request-response {
            background: white;
            border-radius: 12px;
            padding: 25px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        
        .endpoint {
            margin-bottom: 30px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
        }
        
        .endpoint-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 15px;
        }
        
        .method {
            padding: 4px 12px;
            border-radius: 4px;
            font-weight: 600;
            font-size: 12px;
        }
        
        .method.post {
            background: #bee3f8;
            color: #2c5282;
        }
        
        .method.get {
            background: #c6f6d5;
            color: #22543d;
        }
        
        .method.put {
            background: #feebc8;
            color: #7c2d12;
        }
        
        .method.delete {
            background: #fed7d7;
            color: #742a2a;
        }
        
        .code-block {
            background: #2d3748;
            color: #e2e8f0;
            padding: 15px;
            border-radius: 4px;
            overflow-x: auto;
            font-family: 'Courier New', monospace;
            font-size: 13px;
            margin: 10px 0;
        }
        
        .status-icon {
            font-size: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>🧪 API Test Results Dashboard</h1>
            <div class="meta">
                <strong>Job Search AI Assistant</strong> | 
                Executed: {{timestamp}} | 
                Duration: {{duration}} | 
                Environment: {{environment}}
            </div>
        </div>

        <!-- Summary Cards -->
        <div class="summary-grid">
            <div class="stat-card">
                <div class="label">Total Tests</div>
                <div class="value">{{totalTests}}</div>
            </div>
            <div class="stat-card">
                <div class="label">Passed</div>
                <div class="value" style="color: #38a169;">{{passed}}</div>
                <span class="badge success">{{passRate}}%</span>
            </div>
            <div class="stat-card">
                <div class="label">Failed</div>
                <div class="value" style="color: #e53e3e;">{{failed}}</div>
                <span class="badge error">{{failRate}}%</span>
            </div>
            <div class="stat-card">
                <div class="label">Avg Response Time</div>
                <div class="value">{{avgResponseTime}}ms</div>
            </div>
        </div>

        <!-- Service Breakdown -->
        <div class="service-section">
            <h2>📊 Service Breakdown</h2>
            {{#each services}}
            <div class="service-item">
                <div>
                    <span class="status-icon">{{statusIcon}}</span>
                    <span class="service-name">{{name}}</span>
                </div>
                <div class="service-stats">
                    <div>{{passed}}/{{total}} tests</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: {{passRate}}%"></div>
                    </div>
                    <div>⚡ {{avgTime}}ms</div>
                </div>
            </div>
            {{/each}}
        </div>

        <!-- Charts -->
        <div class="charts-grid">
            <div class="chart-card">
                <h3>Response Time Distribution</h3>
                <canvas id="responseTimeChart"></canvas>
            </div>
            <div class="chart-card">
                <h3>Pass/Fail by Service</h3>
                <canvas id="passFailChart"></canvas>
            </div>
        </div>

        <!-- Failed Tests -->
        {{#if hasFailures}}
        <div class="failed-tests">
            <h2>❌ Failed Tests ({{failedCount}})</h2>
            {{#each failedTests}}
            <div class="test-failure">
                <div class="title">{{testCase}}: {{name}}</div>
                <div>Expected: {{expected}}</div>
                <div>Actual: {{actual}}</div>
                <div class="details">
                    {{error}}
                </div>
            </div>
            {{/each}}
        </div>
        {{/if}}

        <!-- Request/Response Examples -->
        <div class="request-response">
            <h2>📝 Request/Response Examples</h2>
            {{#each endpoints}}
            <div class="endpoint">
                <div class="endpoint-header">
                    <span class="status-icon">{{statusIcon}}</span>
                    <span class="method {{methodClass}}">{{method}}</span>
                    <span>{{path}}</span>
                </div>
                
                {{#if requestBody}}
                <div>
                    <strong>Request Body:</strong>
                    <div class="code-block">{{requestBody}}</div>
                </div>
                {{/if}}
                
                <div>
                    <strong>Response ({{statusCode}} {{statusText}}):</strong>
                    <div class="code-block">{{responseBody}}</div>
                </div>
                
                <div style="margin-top: 10px; color: #718096; font-size: 14px;">
                    Response Time: {{responseTime}}ms
                </div>
            </div>
            {{/each}}
        </div>
    </div>

    <script>
        // Chart.js implementations
        // Response Time Distribution
        const ctx1 = document.getElementById('responseTimeChart').getContext('2d');
        new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: {{responseTimeLabels}},
                datasets: [{
                    label: 'Response Time (ms)',
                    data: {{responseTimeData}},
                    backgroundColor: 'rgba(72, 187, 120, 0.6)',
                    borderColor: 'rgba(72, 187, 120, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });

        // Pass/Fail Chart
        const ctx2 = document.getElementById('passFailChart').getContext('2d');
        new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: {{serviceLabels}},
                datasets: [{
                    data: {{servicePassRates}},
                    backgroundColor: [
                        '#48bb78', '#38a169', '#68d391',
                        '#4299e1', '#667eea', '#764ba2'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    </script>
</body>
</html>
```

### Newman Script to Generate Dashboard

**File:** `run-tests.js`

```javascript
const newman = require('newman');
const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

// Run Newman tests
newman.run({
    collection: require('./Job_Search_AI_Assistant_API.postman_collection.json'),
    environment: require('./test-environment.json'),
    reporters: ['cli', 'json'],
    reporter: {
        json: {
            export: './test-results.json'
        }
    }
}, function (err, summary) {
    if (err) {
        console.error('Error running tests:', err);
        return;
    }

    // Process results
    const results = processResults(summary);
    
    // Generate HTML
    generateDashboard(results);
    
    console.log('✅ Dashboard generated: test-results-dashboard.html');
});

function processResults(summary) {
    const results = {
        timestamp: new Date().toISOString(),
        duration: `${summary.run.timings.completed - summary.run.timings.started}ms`,
        environment: 'local',
        totalTests: summary.run.stats.assertions.total,
        passed: summary.run.stats.assertions.total - summary.run.stats.assertions.failed,
        failed: summary.run.stats.assertions.failed,
        passRate: ((summary.run.stats.assertions.total - summary.run.stats.assertions.failed) / summary.run.stats.assertions.total * 100).toFixed(1),
        failRate: (summary.run.stats.assertions.failed / summary.run.stats.assertions.total * 100).toFixed(1),
        services: groupByService(summary.run.executions),
        failedTests: extractFailures(summary.run.executions),
        endpoints: extractEndpoints(summary.run.executions),
        avgResponseTime: calculateAvgResponseTime(summary.run.executions)
    };
    
    return results;
}

function groupByService(executions) {
    const services = {};
    
    executions.forEach(execution => {
        const service = extractService(execution.item.name);
        if (!services[service]) {
            services[service] = {
                name: service,
                total: 0,
                passed: 0,
                failed: 0,
                times: []
            };
        }
        
        services[service].total++;
        const assertions = execution.assertions || [];
        const hasFailed = assertions.some(a => a.error);
        
        if (hasFailed) {
            services[service].failed++;
        } else {
            services[service].passed++;
        }
        
        services[service].times.push(execution.response.responseTime);
    });
    
    return Object.values(services).map(s => ({
        ...s,
        passRate: (s.passed / s.total * 100).toFixed(0),
        avgTime: Math.round(s.times.reduce((a,b) => a+b, 0) / s.times.length),
        statusIcon: s.failed === 0 ? '✅' : s.failed < s.total * 0.2 ? '⚠️' : '❌'
    }));
}

function extractFailures(executions) {
    const failures = [];
    
    executions.forEach(execution => {
        const assertions = execution.assertions || [];
        assertions.forEach(assertion => {
            if (assertion.error) {
                failures.push({
                    testCase: execution.item.name,
                    name: assertion.assertion,
                    expected: assertion.error.expected || 'N/A',
                    actual: assertion.error.actual || 'N/A',
                    error: assertion.error.message
                });
            }
        });
    });
    
    return failures;
}

function extractEndpoints(executions) {
    return executions.slice(0, 10).map(execution => ({
        method: execution.request.method,
        methodClass: execution.request.method.toLowerCase(),
        path: execution.request.url.path.join('/'),
        requestBody: JSON.stringify(execution.request.body, null, 2),
        statusCode: execution.response.code,
        statusText: execution.response.status,
        responseBody: JSON.stringify(execution.response.body, null, 2),
        responseTime: execution.response.responseTime,
        statusIcon: execution.response.code < 400 ? '✅' : '❌'
    }));
}

function calculateAvgResponseTime(executions) {
    const times = executions.map(e => e.response.responseTime);
    return Math.round(times.reduce((a,b) => a+b, 0) / times.length);
}

function extractService(name) {
    if (name.includes('Auth')) return 'Auth Service';
    if (name.includes('Email')) return 'Email Service';
    if (name.includes('AI')) return 'AI Service';
    if (name.includes('Application')) return 'Application Service';
    if (name.includes('Task')) return 'Task Service';
    if (name.includes('Coach')) return 'Coach Service';
    return 'Other';
}

function generateDashboard(results) {
    const templatePath = path.join(__dirname, 'test-dashboard-template.html');
    const template = fs.readFileSync(templatePath, 'utf8');
    const compiledTemplate = Handlebars.compile(template);
    
    const html = compiledTemplate(results);
    
    fs.writeFileSync('test-results-dashboard.html', html);
}
```

---

## 🚀 Running the Tests

### Manual Testing with Postman
1. Import collection: `Job_Search_AI_Assistant_API.postman_collection.json`
2. Set environment variables (baseUrl, tokens, etc.)
3. Run collection manually

### Automated Testing with Newman
```bash
# Install Newman
npm install -g newman newman-reporter-html

# Run tests and generate dashboard
node run-tests.js

# Or use Newman directly
newman run Job_Search_AI_Assistant_API.postman_collection.json \
    -e test-environment.json \
    --reporters cli,html \
    --reporter-html-export test-results.html
```

### CI/CD Integration (GitHub Actions)

**File:** `.github/workflows/api-tests.yml`

```yaml
name: API Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 */6 * * *'  # Run every 6 hours

jobs:
  api-tests:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test_password
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Set up Java
        uses: actions/setup-java@v3
        with:
          java-version: '21'
          distribution: 'temurin'

      - name: Start services
        run: docker-compose up -d

      - name: Wait for services
        run: |
          sleep 30
          curl --retry 10 --retry-delay 5 http://localhost:8081/actuator/health

      - name: Install Newman
        run: npm install -g newman newman-reporter-html

      - name: Run API Tests
        run: node run-tests.js

      - name: Upload test results
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: |
            test-results-dashboard.html
            test-results.json

      - name: Comment PR with results
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v6
        with:
          script: |
            const fs = require('fs');
            const results = JSON.parse(fs.readFileSync('test-results.json', 'utf8'));
            const comment = `## API Test Results
            - **Total Tests:** ${results.totalTests}
            - **Passed:** ${results.passed} (${results.passRate}%)
            - **Failed:** ${results.failed} (${results.failRate}%)
            - **Avg Response Time:** ${results.avgResponseTime}ms
            
            [View Full Dashboard](https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }})
            `;
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.name,
              body: comment
            });
```

---

## 📝 Best Practices

1. **Test Data Management**
   - Use setup/teardown scripts
   - Create test users and data before tests
   - Clean up after tests

2. **Environment Variables**
   - Never hardcode credentials
   - Use environment-specific configs
   - Rotate test credentials regularly

3. **Test Organization**
   - Group tests by service
   - Use descriptive test names
   - Tag tests (smoke, regression, integration)

4. **Continuous Monitoring**
   - Schedule tests to run periodically
   - Alert on failures
   - Track metrics over time

5. **Documentation**
   - Document test cases
   - Keep collection updated
   - Share knowledge with team

---

**End of API Testing Plan**

This comprehensive plan provides everything needed to test all APIs, generate real-time dashboards, and integrate with CI/CD pipelines. The HTML dashboard gives a beautiful, interactive view of test results with all metrics, failures, and request/response details.
