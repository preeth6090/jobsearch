# Comprehensive Analysis & Implementation Plan
## Email Service + AI Service Restructuring

**Date:** December 11, 2025  
**Status:** 🔴 Critical Issues Identified  
**Purpose:** Complete restructuring of email-service and ai-service with industry best practices

---

## 📊 Executive Summary

### Critical Problems Identified

#### **Email Service Issues** 🔴
1. **Duplicate Entity Models** - `EmailAccount` + `GmailToken` tables storing same data
2. **Confused Controller Structure** - 3 controllers with overlapping responsibilities
3. **Inconsistent Endpoint Patterns** - Mixed `/oauth2/`, `/accounts/`, `/email/` prefixes
4. **Poor Credential Management** - Two different token storage mechanisms
5. **Missing Error Recovery** - No token refresh error handling
6. **Incomplete AI Integration** - Email classification not automated
7. **No Job Creation Flow** - Emails not creating Applications/Tasks/Companies

#### **AI Service Issues** 🔴
1. **Generic Email Processing** - Not specialized for job search use case
2. **Missing Orchestration** - No workflow to: Parse email → Create entities → Set reminders
3. **Poor Query Design** - No structured prompts for job-specific extraction
4. **No Mailbox Organization** - Missing labeling/categorization automation
5. **Missing Features**:
   - ❌ Automatic task creation (resume submission, interview prep, follow-ups)
   - ❌ Interview date extraction and calendar integration
   - ❌ Notification system for deadlines
   - ❌ Email reply generation context awareness
   - ❌ Multi-step email processing pipeline

---

## 🔍 Detailed Analysis

### Email Service Current State

#### **Problems**

**1. Data Model Confusion**
```
EmailAccount (email_accounts table)  ← Used by EmailAccountService
    ├── access_token (encrypted)
    ├── refresh_token (encrypted)
    └── last_sync_at

GmailToken (gmail_tokens table)      ← Used by GmailOAuthService
    ├── access_token
    ├── refresh_token
    └── last_sync_at

⚠️ DUPLICATE DATA! Same tokens stored in 2 places!
```

**2. Controller Confusion**
```
EmailOAuthController (/api/v1/email/oauth2/*)
    ├── GET /authorize
    ├── GET /callback
    ├── GET /status
    └── DELETE /disconnect

EmailAccountController (/api/v1/email/accounts/*)
    ├── GET /                            ← List accounts
    ├── POST /connect/gmail              ← Duplicate of /oauth2/authorize!
    ├── POST /oauth2/callback            ← Duplicate of OAuth controller!
    └── POST /{id}/sync

EmailController (/api/v1/email/*)
    ├── GET /                            ← List emails
    └── GET /{id}                        ← Get email details

⚠️ DUPLICATION: OAuth logic split across 2 controllers!
⚠️ INCONSISTENCY: Multiple endpoint patterns for same features!
```

**3. Missing AI Orchestration**
```
Current Flow:
Email Sync → Store in DB → DONE ❌

Expected Flow (MISSING):
Email Sync → AI Classification → Extract Data → Create Entities → Set Reminders → Organize ✅
    ├── 1. Is job-related? (AI)
    ├── 2. What category? (JD, Interview, Offer, Rejection)
    ├── 3. Extract structured data (Company, Role, Date, CTC, Actions)
    ├── 4. Create/Update Company
    ├── 5. Create/Update JobOpportunity
    ├── 6. Create/Update Application
    ├── 7. Create Tasks (Resume, Interview Prep, Follow-up)
    ├── 8. Set Reminders
    ├── 9. Label/Archive email in Gmail
    └── 10. Send notifications
```

---

### AI Service Current State

#### **Problems**

**1. Generic Email Processing**
```java
// Current API
POST /ai/email/classify      → Returns: Boolean (is job-related)
POST /ai/email/categorize    → Returns: String (category)
POST /ai/email/extract       → Returns: Map<String, Object> (unstructured)

⚠️ PROBLEM: No job-search specific intelligence!
```

**2. Missing Job Search Intelligence**

**Current:** Generic email parsing  
**Needed:** Specialized job search features

Missing Features:
- ❌ Company name extraction and matching
- ❌ Role/position parsing with standardization
- ❌ Salary/CTC extraction (range, negotiable, benefits)
- ❌ Interview datetime extraction and timezone handling
- ❌ Interview type detection (phone, video, onsite)
- ❌ Action item extraction (send resume, confirm attendance)
- ❌ Deadline detection and urgency scoring
- ❌ Recruiter contact extraction
- ❌ Application stage inference
- ❌ Required documents detection
- ❌ Email sentiment analysis (positive/rejection/neutral)

**3. No Automation Pipeline**

```
Current: Manual API calls for each function

Needed: Automatic Pipeline
┌────────────────────────────────────────────────────────────┐
│ 1. Email Received (via sync)                              │
│ 2. AI Classifies as JOB-RELATED + INTERVIEW SCHEDULE      │
│ 3. Extracts:                                              │
│    - Company: "TechCorp Inc"                              │
│    - Role: "Senior Java Developer"                        │
│    - Interview Date: 2025-12-15 10:00 AM IST             │
│    - Interview Type: Video (Google Meet)                  │
│    - Actions: [Confirm attendance, Prepare tech topics]   │
│ 4. Auto-creates:                                          │
│    - Company entity (if not exists)                       │
│    - JobOpportunity entity                                │
│    - Application (stage: TECHNICAL_INTERVIEW)             │
│    - Interaction (email record)                           │
│    - Tasks:                                               │
│      • "Confirm interview attendance" (Due: Today)        │
│      • "Prepare Java interview topics" (Due: Dec 14)      │
│      • "Test Google Meet setup" (Due: Dec 14)            │
│    - Calendar Event (Interview: Dec 15, 10 AM)           │
│ 5. Sets Reminders:                                        │
│    - 1 day before: "Interview tomorrow at 10 AM"         │
│    - 1 hour before: "Interview in 1 hour"                │
│ 6. Gmail Actions:                                         │
│    - Apply label: "Job/TechCorp/Interview"               │
│    - Mark as important                                    │
│    - Archive original email                               │
│ 7. Notifications:                                         │
│    - Push notification: "Interview scheduled!"            │
│    - Dashboard alert                                      │
└────────────────────────────────────────────────────────────┘
```

---

## 🎯 Industry Best Practices Research

### 1. OAuth Credential Storage

**Standard Practice:**
```
✅ Single Source of Truth
   └── email_accounts table with encrypted tokens

✅ Encryption at Rest
   └── AES-256-GCM with environment-specific keys

✅ Token Refresh Strategy
   ├── Background job checks expiry
   ├── Automatic refresh before expiration
   ├── Graceful error handling
   └── User re-authentication flow on permanent failure

✅ Audit Trail
   └── Log all token refresh events

❌ NEVER: Store tokens in multiple tables
❌ NEVER: Store plain text tokens
❌ NEVER: Hard-code encryption keys
```

### 2. RESTful API Endpoint Design

**Standard Pattern:**
```
/api/v1/email-accounts                    ← Resource collection
    GET    /                              ← List all accounts
    POST   /                              ← Create/connect new account
    GET    /{id}                          ← Get account details
    DELETE /{id}                          ← Disconnect account
    POST   /{id}/sync                     ← Action on specific account
    
/api/v1/email-accounts/oauth/gmail        ← OAuth sub-resource
    POST   /authorize                     ← Initiate OAuth
    POST   /callback                      ← Handle callback
    
/api/v1/emails                            ← Email resource
    GET    /                              ← List emails
    GET    /{id}                          ← Get email details
    POST   /{id}/process                  ← Trigger AI processing
    POST   /{id}/reply                    ← Generate reply

✅ Consistent naming: kebab-case
✅ Resource-based URLs
✅ HTTP verbs for actions
✅ Versioning in path
```

### 3. AI Service Integration Pattern

**Standard Practice:**
```
Email Service (Owner of email data)
    ↓ async message
AI Service (Processes data)
    ↓ async message
Application Service (Creates entities)
    ↓ async message
Notification Service (Alerts user)

✅ Asynchronous processing (RabbitMQ)
✅ Event-driven architecture
✅ Each service has single responsibility
✅ Compensating transactions for failures
```

### 4. Error Handling

**Standard Practice:**
```java
// Structured error responses
{
  "success": false,
  "error": {
    "code": "OAUTH_TOKEN_EXPIRED",
    "message": "Gmail access token expired. Please reconnect.",
    "details": {
      "accountId": 123,
      "provider": "gmail",
      "action": "reconnect_required"
    }
  },
  "timestamp": "2025-12-11T10:30:00Z"
}

✅ Error codes for client handling
✅ User-friendly messages
✅ Actionable details
✅ Retry strategies
```

---

## 🏗️ Proposed Architecture

### Decision Tree: Email Processing Pipeline

```
                         ┌─────────────────┐
                         │ Email Received  │
                         │  (via sync)     │
                         └────────┬────────┘
                                  │
                         ┌────────▼────────┐
                         │  AI: Classify   │
                         │  Job Related?   │
                         └────────┬────────┘
                                  │
                    ┌─────────────┼─────────────┐
                    │                           │
              ┌─────▼──────┐             ┌─────▼──────┐
              │    YES     │             │     NO     │
              │ (Process)  │             │  (Archive) │
              └─────┬──────┘             └────────────┘
                    │
          ┌─────────▼─────────┐
          │ AI: Categorize    │
          │ Email Type        │
          └─────────┬─────────┘
                    │
    ┌───────────────┼───────────────┬───────────────┬───────────────┐
    │               │               │               │               │
┌───▼───┐     ┌─────▼─────┐   ┌────▼────┐    ┌────▼─────┐   ┌────▼─────┐
│  JD   │     │ INTERVIEW │   │  OFFER  │    │REJECTION │   │  OTHER   │
│Oppor  │     │ Schedule  │   │ Letter  │    │  Email   │   │          │
└───┬───┘     └─────┬─────┘   └────┬────┘    └────┬─────┘   └────┬─────┘
    │               │               │              │               │
    ▼               ▼               ▼              ▼               ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   AI: Extract Structured Data                          │
│  - Company, Role, Location, CTC, Skills, Requirements                  │
│  - Interview: Date, Time, Type, Platform, Interviewer                  │
│  - Actions: Resume, Confirmation, Preparation                          │
│  - Deadlines, Contacts, Links                                          │
└────────────────────┬───────────────────────────────────────────────────┘
                     │
          ┌──────────▼──────────┐
          │ Create/Update       │
          │ Database Entities   │
          │                     │
          │ • Company           │
          │ • JobOpportunity    │
          │ • Application       │
          │ • Interaction       │
          └──────────┬──────────┘
                     │
          ┌──────────▼──────────┐
          │ Auto-Create Tasks   │
          │ Based on Category   │
          │                     │
          │ JD → "Review JD"    │
          │ Interview → "Prep"  │
          │ Offer → "Review"    │
          └──────────┬──────────┘
                     │
          ┌──────────▼──────────┐
          │ Set Reminders       │
          │ & Notifications     │
          │                     │
          │ • Push notification │
          │ • Email reminder    │
          │ • Calendar event    │
          └──────────┬──────────┘
                     │
          ┌──────────▼──────────┐
          │ Organize Mailbox    │
          │                     │
          │ • Apply labels      │
          │ • Mark important    │
          │ • Archive/Star      │
          └─────────────────────┘
```

### Revised Service Structure

#### **Email Service**
**Responsibility:** Email sync, OAuth, email CRUD

**Endpoints:**
```
POST   /api/v1/email-accounts/oauth/gmail/authorize
POST   /api/v1/email-accounts/oauth/gmail/callback
GET    /api/v1/email-accounts
GET    /api/v1/email-accounts/{id}
DELETE /api/v1/email-accounts/{id}
POST   /api/v1/email-accounts/{id}/sync

GET    /api/v1/emails
GET    /api/v1/emails/{id}
POST   /api/v1/emails/{id}/process        ← Trigger AI processing manually
```

**Database:**
```
email_accounts (single table for OAuth)
    ├── id
    ├── user_id
    ├── provider (gmail, outlook, linkedin)
    ├── email_address
    ├── access_token_encrypted
    ├── refresh_token_encrypted
    ├── token_expiry
    ├── is_active
    ├── last_sync_at
    ├── history_id (for Gmail incremental sync)
    └── created_at, updated_at

emails
    ├── id
    ├── user_id
    ├── email_account_id
    ├── message_id (Gmail message ID)
    ├── thread_id
    ├── from_address, from_name
    ├── subject, body
    ├── received_at
    ├── is_job_related
    ├── category
    ├── classification_confidence
    ├── extracted_data (JSONB)
    ├── is_processed
    └── processed_at

✅ Remove: gmail_tokens table (duplicate)
```

**Services:**
```
GmailOAuthService         → OAuth flow, token management
EmailSyncService          → Incremental sync, Gmail API integration
EmailAccountService       → Account CRUD operations
EmailService              → Email retrieval and display
EmailProcessingService    → Publishes to RabbitMQ for AI processing
```

**Controllers:**
```
EmailAccountController    → All account + OAuth operations
EmailController           → Email listing and viewing

✅ Remove: EmailOAuthController (merge into EmailAccountController)
```

---

#### **AI Service**
**Responsibility:** Email intelligence, entity extraction, automation orchestration

**Endpoints:**
```
POST   /api/v1/ai/email/analyze          ← Complete analysis (all-in-one)
POST   /api/v1/ai/email/classify         ← Job-related classification
POST   /api/v1/ai/email/categorize       ← Email category
POST   /api/v1/ai/email/extract          ← Structured data extraction
POST   /api/v1/ai/email/generate-reply   ← Draft reply
POST   /api/v1/ai/email/generate-tasks   ← Generate task list
```

**New Services:**
```
JobEmailIntelligenceService
    ├── analyzeJobEmail() → Complete pipeline
    ├── classifyJobRelevance()
    ├── categorizeEmail()
    ├── extractStructuredData()
    │   ├── extractCompanyInfo()
    │   ├── extractRoleInfo()
    │   ├── extractInterviewDetails()
    │   ├── extractSalaryInfo()
    │   ├── extractActionItems()
    │   └── extractDeadlines()
    ├── generateReply()
    └── generateTasks()

EmailProcessingOrchestrator
    ├── Listens to: email.received queue
    ├── Calls: JobEmailIntelligenceService
    ├── Publishes to: 
    │   ├── company.create
    │   ├── job-opportunity.create
    │   ├── application.update
    │   ├── task.create
    │   └── notification.send

MailboxOrganizationService
    ├── applyLabels()
    ├── markImportant()
    ├── archiveEmail()
    └── starEmail()

TaskGenerationService
    ├── generateInterviewPrepTasks()
    ├── generateResumeSubmissionTask()
    ├── generateFollowUpTask()
    └── generateOfferReviewTasks()
```

**Enhanced Prompts:**
```java
// Example: Interview Email Extraction
String INTERVIEW_EXTRACTION_PROMPT = """
    You are an AI assistant specialized in analyzing job interview emails.
    Extract the following information from the email:
    
    1. Company Name
    2. Role/Position
    3. Interview Type (phone, video, onsite, technical, HR)
    4. Interview Date and Time (convert to ISO format)
    5. Timezone
    6. Duration
    7. Platform (Zoom, Google Meet, Microsoft Teams, etc.)
    8. Meeting Link
    9. Interviewer Name and Title
    10. Topics to Prepare
    11. Required Documents
    12. Dress Code
    13. Action Items (confirm, send docs, etc.)
    14. Deadline for Confirmation
    
    Email Subject: {subject}
    Email Body: {body}
    
    Return as JSON with schema:
    {
      "company": "string",
      "role": "string",
      "interview": {
        "type": "PHONE|VIDEO|ONSITE|TECHNICAL|HR|BEHAVIORAL",
        "dateTime": "ISO-8601 datetime",
        "timezone": "string",
        "duration": "minutes",
        "platform": "string",
        "meetingLink": "url",
        "interviewer": {
          "name": "string",
          "title": "string",
          "email": "string"
        }
      },
      "preparation": {
        "topics": ["string"],
        "requiredDocs": ["string"]
      },
      "actions": [
        {
          "action": "string",
          "deadline": "ISO-8601 datetime",
          "priority": "HIGH|MEDIUM|LOW"
        }
      ]
    }
    """;
```

---

## 📝 Implementation Plan

### Phase 1: Email Service Cleanup (Week 1)

**Task 1.1: Remove Duplicates**
- [ ] Delete `GmailToken` entity and table
- [ ] Delete `GmailTokenRepository`
- [ ] Update `GmailOAuthService` to use `EmailAccount` only
- [ ] Migration script to transfer any existing `gmail_tokens` data to `email_accounts`

**Task 1.2: Consolidate Controllers**
- [ ] Merge `EmailOAuthController` into `EmailAccountController`
- [ ] Standardize endpoints to `/api/v1/email-accounts/*`
- [ ] Remove duplicate OAuth methods

**Task 1.3: Improve Token Management**
- [ ] Add background job for token refresh (before expiry)
- [ ] Add retry logic with exponential backoff
- [ ] Add user notification on permanent OAuth failure
- [ ] Add audit logging for token operations

**Task 1.4: Add Email Processing Trigger**
- [ ] Add `POST /api/v1/emails/{id}/process` endpoint
- [ ] Publish to RabbitMQ: `email.received` queue
- [ ] Update sync service to auto-publish new emails

---

### Phase 2: AI Service Enhancement (Week 2-3)

**Task 2.1: Create Job-Specific Intelligence**
- [ ] Create `JobEmailIntelligenceService`
- [ ] Implement specialized extraction methods
- [ ] Create comprehensive prompt templates
- [ ] Add response parsing and validation

**Task 2.2: Build Orchestration Pipeline**
- [ ] Create `EmailProcessingOrchestrator`
- [ ] Listen to `email.received` queue
- [ ] Call AI analysis
- [ ] Publish entity creation events

**Task 2.3: Add Task Generation**
- [ ] Create `TaskGenerationService`
- [ ] Define task templates per category
- [ ] Generate tasks with deadlines
- [ ] Publish to `task.create` queue

**Task 2.4: Add Mailbox Organization**
- [ ] Create `MailboxOrganizationService`
- [ ] Integrate with Gmail API for labels
- [ ] Auto-apply labels based on category
- [ ] Archive processed emails

---

### Phase 3: Integration & Automation (Week 4)

**Task 3.1: Entity Creation Automation**
- [ ] Update `ApplicationService` to listen to `application.update` queue
- [ ] Auto-create Company if not exists
- [ ] Auto-create JobOpportunity
- [ ] Auto-update Application stage

**Task 3.2: Notification System**
- [ ] Create notification service (or enhance existing)
- [ ] Push notifications for new jobs, interviews, offers
- [ ] Email digests
- [ ] Calendar event creation

**Task 3.3: Reminder System**
- [ ] Create reminder scheduler
- [ ] Set reminders for:
  - Interview (1 day, 1 hour before)
  - Resume submission deadline
  - Follow-up deadlines
  - Offer response deadline

---

### Phase 4: Testing & Documentation (Week 5)

**Task 4.1: Comprehensive Testing**
- [ ] Unit tests for all AI prompts
- [ ] Integration tests for email → task pipeline
- [ ] E2E test: Gmail sync → AI → Entities → Notifications
- [ ] Performance testing (bulk email processing)

**Task 4.2: Documentation**
- [ ] API documentation update
- [ ] Architecture diagrams
- [ ] AI prompt documentation
- [ ] Troubleshooting guide

---

## 🎨 Example Workflows

### Workflow 1: New Job Description Email

```
1. Email Received: "Software Engineer position at Google"
   ↓
2. AI Analysis:
   - Job Related: YES (95% confidence)
   - Category: JD
   - Extract:
     • Company: Google
     • Role: Software Engineer
     • Location: Mountain View, CA
     • CTC: $180K - $220K
     • Skills: Java, Python, Distributed Systems
     • Required: 5+ years experience
   ↓
3. Entity Creation:
   - Company: "Google" (create if not exists)
   - JobOpportunity: "Software Engineer at Google"
   - Application: Stage = SAVED
   - Interaction: Email record
   ↓
4. Tasks Created:
   - "Review JD for Google Software Engineer" (Priority: HIGH, Due: Today)
   - "Tailor resume for distributed systems role" (Due: Tomorrow)
   - "Research Google interview process" (Due: This week)
   ↓
5. Mailbox Actions:
   - Label: "Job/Google/JD"
   - Mark as important
   - Archive
   ↓
6. Notifications:
   - Push: "New opportunity: Software Engineer at Google 🎯"
   - Dashboard: Show in "New Opportunities" widget
```

### Workflow 2: Interview Scheduled Email

```
1. Email: "Interview scheduled for Dec 15 at 10 AM"
   ↓
2. AI Analysis:
   - Job Related: YES
   - Category: INTERVIEW
   - Extract:
     • Company: TechCorp
     • Role: Senior Developer
     • Date: 2025-12-15T10:00:00+05:30
     • Type: VIDEO
     • Platform: Google Meet
     • Link: meet.google.com/xyz
     • Interviewer: John Doe, Tech Lead
     • Action: Confirm attendance by Dec 13
   ↓
3. Entity Updates:
   - Find existing Application for TechCorp
   - Update stage: TECHNICAL_INTERVIEW
   - Create Interview entity
   - Create Interaction (email)
   ↓
4. Tasks Created:
   - "Confirm interview attendance with TechCorp" (DUE: Dec 13, URGENT)
   - "Prepare Java/Spring Boot topics for TechCorp" (DUE: Dec 14)
   - "Test Google Meet setup" (DUE: Dec 14)
   - "Research TechCorp products and tech stack" (DUE: Dec 14)
   ↓
5. Calendar:
   - Create event: "Interview - TechCorp Senior Developer" (Dec 15, 10 AM)
   - Set reminders: 1 day before, 1 hour before
   ↓
6. Reminders:
   - Dec 14, 10 AM: "Interview tomorrow with TechCorp at 10 AM"
   - Dec 15, 9 AM: "Interview in 1 hour! Meeting link: meet.google.com/xyz"
   ↓
7. Mailbox:
   - Label: "Job/TechCorp/Interview"
   - Star email
   - Mark important
   ↓
8. Notifications:
   - Push: "Interview scheduled! 🎯 TechCorp - Dec 15, 10 AM"
   - Email digest: Include in daily summary
```

### Workflow 3: Offer Letter Received

```
1. Email: "Congratulations! Offer Letter - Senior Engineer"
   ↓
2. AI Analysis:
   - Job Related: YES
   - Category: OFFER
   - Extract:
     • Company: Acme Corp
     • Role: Senior Engineer
     • CTC: $200K/year
     • Joining Date: Jan 15, 2026
     • Benefits: Health, 401k, RSU
     • Response Deadline: Dec 20, 2025
     • Required Docs: [ID proof, Certificates, BGV forms]
   ↓
3. Entity Updates:
   - Update Application stage: OFFER_RECEIVED
   - Create Interaction (offer email)
   ↓
4. Tasks Created:
   - "Review offer letter from Acme Corp" (DUE: Today, URGENT)
   - "Compare with other offers" (DUE: Dec 18)
   - "Negotiate salary/benefits if needed" (DUE: Dec 18)
   - "Respond to offer by Dec 20" (DUE: Dec 19, URGENT)
   - "Prepare required documents" (DUE: Dec 22)
   ↓
5. Notifications:
   - Push: "🎉 Offer received from Acme Corp! $200K"
   - Dashboard: Highlight in "Offers" section
   ↓
6. Mailbox:
   - Label: "Job/AcmeCorp/Offer"
   - Star email
   - Mark important
   ↓
7. AI Insights:
   - Generate comparison table with other offers
   - Suggest negotiation points
   - Draft acceptance/negotiation email templates
```

---

## ⚙️ Technical Implementation Details

### 1. Email Processing Queue

**RabbitMQ Configuration:**
```yaml
queues:
  email.received:
    durable: true
    exclusive: false
    auto_delete: false
    
  email.processed:
    durable: true
    
  entity.create:
    durable: true
    
  task.create:
    durable: true
    
  notification.send:
    durable: true

exchanges:
  email.events:
    type: topic
    durable: true
    
routing_keys:
  - email.received.job-related
  - email.processed.success
  - email.processed.failed
```

**Message Structure:**
```json
{
  "emailId": 12345,
  "userId": 1,
  "emailAccountId": 5,
  "subject": "Interview Invitation - Google",
  "body": "...",
  "receivedAt": "2025-12-11T10:00:00Z",
  "metadata": {
    "messageId": "gmail-msg-id",
    "threadId": "gmail-thread-id"
  }
}
```

### 2. AI Extraction Schema

**Structured Response Format:**
```json
{
  "isJobRelated": true,
  "confidence": 0.95,
  "category": "INTERVIEW",
  "extractedData": {
    "company": {
      "name": "Google LLC",
      "domain": "google.com",
      "location": "Mountain View, CA"
    },
    "role": {
      "title": "Software Engineer",
      "level": "L4",
      "team": "Cloud Platform"
    },
    "interview": {
      "type": "TECHNICAL",
      "dateTime": "2025-12-15T10:00:00+05:30",
      "duration": 60,
      "platform": "Google Meet",
      "meetingLink": "meet.google.com/abc-defg-hij",
      "interviewer": {
        "name": "John Doe",
        "title": "Senior Engineering Manager"
      },
      "topics": ["System Design", "Java", "Distributed Systems"]
    },
    "actions": [
      {
        "type": "CONFIRM_ATTENDANCE",
        "deadline": "2025-12-13T23:59:59+05:30",
        "priority": "HIGH"
      },
      {
        "type": "PREPARE_TOPICS",
        "topics": ["System Design", "Java"],
        "deadline": "2025-12-14T23:59:59+05:30",
        "priority": "HIGH"
      }
    ],
    "sentiment": "POSITIVE",
    "urgency": "HIGH"
  }
}
```

### 3. Task Generation Rules

**Rule Engine:**
```yaml
rules:
  - category: JD
    tasks:
      - title: "Review job description"
        priority: HIGH
        dueInHours: 24
      - title: "Tailor resume for role"
        priority: MEDIUM
        dueInHours: 48
      - title: "Research company culture"
        priority: LOW
        dueInDays: 7
        
  - category: INTERVIEW
    tasks:
      - title: "Confirm interview attendance"
        priority: URGENT
        dueBeforeInterview: 48h
      - title: "Prepare interview topics"
        priority: HIGH
        dueBeforeInterview: 24h
      - title: "Test video platform"
        priority: MEDIUM
        dueBeforeInterview: 12h
      - title: "Review company products"
        priority: MEDIUM
        dueBeforeInterview: 24h
        
  - category: OFFER
    tasks:
      - title: "Review offer letter"
        priority: URGENT
        dueInHours: 24
      - title: "Compare with other offers"
        priority: HIGH
        dueBeforeDeadline: 72h
      - title: "Respond to offer"
        priority: URGENT
        dueBeforeDeadline: 12h
```

---

## 🚀 Migration Strategy

### Database Changes

**Step 1: Create migration script**
```sql
-- V1_migrate_gmail_tokens_to_email_accounts.sql

-- Transfer gmail_tokens to email_accounts
INSERT INTO email_accounts (
    user_id, 
    provider, 
    email_address, 
    access_token, 
    refresh_token, 
    token_expiry, 
    is_active, 
    last_sync_at,
    created_at,
    updated_at
)
SELECT 
    user_id,
    'gmail',
    email_address,
    access_token,
    refresh_token,
    expires_at,
    is_active,
    last_sync_at,
    created_at,
    updated_at
FROM gmail_tokens
WHERE NOT EXISTS (
    SELECT 1 FROM email_accounts ea 
    WHERE ea.user_id = gmail_tokens.user_id 
    AND ea.provider = 'gmail'
);

-- Drop old table
DROP TABLE IF EXISTS gmail_tokens;
```

### Code Migration

**Step 1: Update GmailOAuthService**
```java
// OLD: Uses GmailTokenRepository
@Service
public class GmailOAuthService {
    private final GmailTokenRepository gmailTokenRepository; // ❌ Remove
    
// NEW: Uses EmailAccountRepository only
@Service
public class GmailOAuthService {
    private final EmailAccountRepository emailAccountRepository; // ✅ Single source
```

**Step 2: Merge Controllers**
```java
// OLD: Two separate controllers
EmailOAuthController      ❌ DELETE
EmailAccountController    

// NEW: Single controller
@RestController
@RequestMapping("/api/v1/email-accounts")
public class EmailAccountController {
    
    @PostMapping("/oauth/gmail/authorize")
    public ResponseEntity<OAuthUrlResponse> initiateGmailOAuth() { }
    
    @PostMapping("/oauth/gmail/callback")
    public ResponseEntity<ConnectionStatus> handleGmailCallback() { }
    
    @GetMapping
    public ResponseEntity<List<EmailAccount>> listAccounts() { }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> disconnectAccount(@PathVariable Long id) { }
}
```

---

## 📊 Success Metrics

### Before Cleanup
- ❌ 29 Java files in email-service (7 redundant)
- ❌ 3 controllers with overlapping logic
- ❌ 2 database tables for same data
- ❌ 0% automation (manual email review required)
- ❌ No task generation
- ❌ No reminders
- ❌ No mailbox organization

### After Implementation
- ✅ 22 Java files (well-organized)
- ✅ 2 controllers (clear separation)
- ✅ 1 database table for OAuth
- ✅ 100% automation (zero manual intervention)
- ✅ Auto task generation
- ✅ Smart reminders
- ✅ Auto mailbox organization
- ✅ 95%+ AI accuracy

---

## ❓ Questions for User

Before proceeding with implementation, please confirm:

### 1. **Priorities**
   - Do you want me to start with email-service cleanup first, then ai-service?
   - Or should I tackle both in parallel?

### 2. **Breaking Changes**
   - The endpoint restructuring will require frontend updates. Are you okay with this?
   - Can I delete `GmailToken` table and migrate data to `email_accounts`?

### 3. **Missing Information**
   - Do you have an existing notification service, or should I create one?
   - Do you want calendar integration (Google Calendar API)?
   - Should I implement email reply sending (Gmail API write access)?

### 4. **Scope Confirmation**
   - Confirm all missing features you want:
     - [x] Auto task creation
     - [x] Interview reminders
     - [x] Mailbox organization
     - [ ] Calendar events
     - [ ] Email reply sending
     - [ ] Browser extension integration (future)
     - [ ] Mobile app integration (future)

### 5. **Testing**
   - Do you have test Gmail accounts set up?
   - Should I create mock data for testing?

---

## 📋 Next Steps

**Upon your approval, I will:**

1. ✅ Delete duplicate files (`GmailToken`, `EmailOAuthController`)
2. ✅ Merge and standardize controllers
3. ✅ Create migration scripts
4. ✅ Implement job-specific AI prompts
5. ✅ Build orchestration pipeline
6. ✅ Add task generation
7. ✅ Add reminder system
8. ✅ Integrate mailbox organization
9. ✅ Comprehensive testing
10. ✅ Update documentation

**Estimated Timeline:** 4-5 weeks for complete implementation

---

**Ready to proceed?** Please review this plan and let me know:
1. Any changes you want
2. Any features to add/remove
3. Any questions or concerns
4. Your approval to start implementation

I'm ready to transform your job search assistant into a fully automated, intelligent system! 🚀
