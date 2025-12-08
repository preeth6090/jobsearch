# Next/Pending Tasks - AI-Powered Job Search Assistant

**Last Updated:** 2025-12-08 12:49 IST  
**Current Phase:** Phase 2 - Email Integration  
**Status:** READY TO START

---

## Immediate Next Steps (Phase 2)

### Priority 1: Gmail OAuth Integration (Week 1)

#### Task 1.1: Setup Google Cloud Project
**Estimated Time:** 2 hours  
**Dependencies:** None  
**Assignee:** Backend Team

**Steps:**
1. Create Google Cloud Project
2. Enable Gmail API
3. Enable Generative Language API (Gemini)
4. Create OAuth 2.0 credentials
5. Configure consent screen
6. Add authorized redirect URIs
7. Get Client ID and Client Secret
8. Get Gemini API key

**Deliverables:**
- Google Cloud Project ID
- OAuth credentials
- Gemini API key
- Updated .env file

---

#### Task 1.2: Implement OAuth2 Authorization Flow
**Estimated Time:** 8 hours  
**Dependencies:** Task 1.1  
**Assignee:** Backend Team

**Implementation Steps:**
1. Create `GmailOAuthService` class
2. Implement authorization URL generation
3. Implement OAuth callback handler
4. Store access & refresh tokens (encrypted)
5. Implement token refresh logic
6. Add token expiry handling

**Files to Create:**
- `email-service/src/main/java/com/jobassistant/email/service/GmailOAuthService.java`
- `email-service/src/main/java/com/jobassistant/email/controller/OAuthController.java`
- `email-service/src/main/java/com/jobassistant/email/dto/OAuthCallbackRequest.java`

**Test Cases:**
- [ ] Authorization URL generated correctly
- [ ] Callback handles success case
- [ ] Callback handles error case
- [ ] Tokens stored encrypted
- [ ] Token refresh works before expiry

---

#### Task 1.3: Build Email Account Connection UI
**Estimated Time:** 6 hours  
**Dependencies:** Task 1.2  
**Assignee:** Frontend Team

**Implementation Steps:**
1. Create `EmailSettings` page component
2. Add "Connect Gmail" button
3. Implement OAuth popup/redirect flow
4. Handle OAuth callback
5. Display connected accounts
6. Add disconnect functionality

**Files to Create:**
- `frontend/src/pages/EmailSettings.tsx`
- `frontend/src/components/EmailAccountCard.tsx`
- `frontend/src/hooks/useGmailOAuth.ts`

**UI Requirements:**
- Beautiful card design for connected accounts
- Loading states during OAuth
- Error handling with user-friendly messages
- Success confirmation

---

### Priority 2: Email Sync Implementation (Week 1-2)

#### Task 2.1: Implement Incremental Email Fetching
**Estimated Time:** 12 hours  
**Dependencies:** Task 1.2  
**Assignee:** Backend Team

**Implementation Steps:**
1. Create `EmailSyncService` class
2. Implement Gmail API client
3. Add incremental sync logic (fetch only new emails)
4. Handle pagination for large mailboxes
5. Respect Gmail API rate limits
6. Store last sync timestamp
7. Add error handling and retry logic

**Files to Create:**
- `email-service/src/main/java/com/jobassistant/email/service/EmailSyncService.java`
- `email-service/src/main/java/com/jobassistant/email/entity/Email.java`
- `email-service/src/main/java/com/jobassistant/email/repository/EmailRepository.java`

**Database Changes:**
- Create `emails` table (if not exists)
- Add indexes on `user_id`, `received_at`, `message_id`

**Performance Targets:**
- Sync 100 emails in < 30 seconds
- Handle 300 emails/day efficiently
- Stay within Gmail API quota

---

#### Task 2.2: Implement Scheduled Email Sync
**Estimated Time:** 4 hours  
**Dependencies:** Task 2.1  
**Assignee:** Backend Team

**Implementation Steps:**
1. Create `EmailSyncScheduler` class
2. Add `@Scheduled` annotation for periodic sync
3. Configure sync frequency (default: 30 minutes)
4. Add manual sync trigger endpoint
5. Implement sync status tracking
6. Add RabbitMQ integration for async processing

**Files to Create:**
- `email-service/src/main/java/com/jobassistant/email/scheduler/EmailSyncScheduler.java`
- `email-service/src/main/java/com/jobassistant/email/dto/SyncStatusDto.java`

**Configuration:**
```yaml
email:
  sync:
    frequency: 30 # minutes
    batch-size: 100
    max-retries: 3
```

---

### Priority 3: AI-Powered Email Processing (Week 2)

#### Task 3.1: Integrate Email Classification
**Estimated Time:** 6 hours  
**Dependencies:** Task 2.1  
**Assignee:** Backend Team

**Implementation Steps:**
1. Create `EmailClassificationService` class
2. Call AI Service for classification
3. Store classification results
4. Add confidence scoring
5. Handle classification errors

**Files to Create:**
- `email-service/src/main/java/com/jobassistant/email/service/EmailClassificationService.java`

**AI Integration:**
- Use existing `EmailParsingService` from AI Service
- Cache classification results in Redis
- Batch process emails for efficiency

---

#### Task 3.2: Implement Auto-Entity Creation
**Estimated Time:** 10 hours  
**Dependencies:** Task 3.1  
**Assignee:** Backend Team

**Implementation Steps:**
1. Extract structured data from classified emails
2. Auto-create Company if not exists
3. Auto-create JobOpportunity
4. Auto-create Application
5. Auto-create Interaction
6. Link all entities correctly
7. Handle duplicates

**Files to Create:**
- `email-service/src/main/java/com/jobassistant/email/service/EntityCreationService.java`

**Business Logic:**
- Check for existing company by name
- Match job opportunities by title + company
- Create application only for JD/Interview emails
- Always create interaction record

---

### Priority 4: Email UI (Week 2)

#### Task 4.1: Build Email Inbox View
**Estimated Time:** 8 hours  
**Dependencies:** Task 2.1  
**Assignee:** Frontend Team

**Implementation Steps:**
1. Create `EmailInbox` page component
2. Fetch and display classified emails
3. Add category filters (JD, Interview, Offer, etc.)
4. Implement search functionality
5. Add pagination
6. Display extracted information

**Files to Create:**
- `frontend/src/pages/EmailInbox.tsx`
- `frontend/src/components/EmailCard.tsx`
- `frontend/src/components/EmailFilters.tsx`

**UI Features:**
- Card-based layout
- Color coding by category
- Extracted data badges
- Click to view full email
- Manual reclassification option

---

#### Task 4.2: Implement AI Reply Generation UI
**Estimated Time:** 6 hours  
**Dependencies:** Task 4.1  
**Assignee:** Frontend Team

**Implementation Steps:**
1. Add "Generate Reply" button to email view
2. Call AI Service for reply generation
3. Display generated reply in editor
4. Allow editing before sending
5. Implement send functionality (future)

**Files to Create:**
- `frontend/src/components/EmailReplyEditor.tsx`
- `frontend/src/hooks/useGenerateReply.ts`

---

## Phase 2 Summary

### Total Estimated Time: 2 weeks (62 hours)

| Priority | Tasks | Hours | Team |
|----------|-------|-------|------|
| Priority 1 | 3 | 16 | Backend + Frontend |
| Priority 2 | 2 | 16 | Backend |
| Priority 3 | 2 | 16 | Backend |
| Priority 4 | 2 | 14 | Frontend |
| **TOTAL** | **9** | **62** | **Both** |

---

## Phase 3 Preview (Weeks 3-4)

### Application Service Implementation
1. Complete CRUD operations for applications
2. Implement pipeline management
3. Build Kanban board UI
4. Add drag-and-drop functionality
5. Create application detail view
6. Implement timeline component

### Task Service Implementation
1. Auto-generate tasks from emails
2. Implement task scheduling
3. Build task list UI
4. Add daily summary generation
5. Implement next-day plan

**Estimated Time:** 2 weeks (70 hours)

---

## Phase 4 Preview (Weeks 5-7)

### JD Parsing & Interview Coach
1. Implement JD parsing service
2. Build match scoring algorithm
3. Create JD analyzer UI
4. Implement resume upload & parsing
5. Build interview question generation
6. Create answer evaluation system
7. Build interview coach UI

**Estimated Time:** 3 weeks (90 hours)

---

## Technical Debt & Improvements

### High Priority
1. **API Gateway Implementation** (8 hours)
   - Setup Spring Cloud Gateway
   - Configure routing
   - Add JWT validation
   - Implement rate limiting

2. **Unit Test Coverage** (20 hours)
   - Auth Service tests
   - AI Service tests
   - Email Service tests
   - Target: >80% coverage

3. **Integration Tests** (16 hours)
   - TestContainers setup
   - End-to-end API tests
   - Database integration tests

### Medium Priority
1. **CI/CD Pipeline** (12 hours)
   - GitHub Actions setup
   - Automated testing
   - Docker image building
   - Deployment automation

2. **Logging & Monitoring** (8 hours)
   - Structured logging
   - Log aggregation
   - Metrics collection
   - Alerting setup

3. **Performance Optimization** (10 hours)
   - Database query optimization
   - Caching strategy
   - Connection pooling
   - Frontend code splitting

### Low Priority
1. **Documentation Updates** (6 hours)
   - API documentation
   - Architecture diagrams
   - Developer guides
   - User manuals

2. **Code Refactoring** (8 hours)
   - Extract common patterns
   - Improve error handling
   - Add more validation
   - Clean up code

---

## Resource Allocation

### Backend Team (2 developers)
- Week 1: Gmail OAuth + Email Sync
- Week 2: AI Processing + Entity Creation
- Week 3-4: Application Service
- Week 5-7: JD Parsing + Interview Coach

### Frontend Team (1 developer)
- Week 1: Email Settings UI
- Week 2: Email Inbox UI
- Week 3-4: Application Pipeline UI
- Week 5-7: Interview Coach UI

### DevOps (Part-time)
- Week 1-2: API Gateway setup
- Week 3-4: CI/CD pipeline
- Week 5-7: Monitoring & logging

---

## Risks & Mitigation

### Risk 1: Gmail API Rate Limits
**Impact:** High  
**Probability:** Medium  
**Mitigation:**
- Implement aggressive caching
- Use incremental sync
- Add retry logic with exponential backoff
- Monitor quota usage

### Risk 2: Gemini API Costs
**Impact:** Medium  
**Probability:** High  
**Mitigation:**
- Start with free tier (Gemini Flash)
- Cache AI responses
- Batch process emails
- Monitor API usage

### Risk 3: Complex Email Parsing
**Impact:** Medium  
**Probability:** Medium  
**Mitigation:**
- Use AI for extraction
- Add manual correction UI
- Improve prompts iteratively
- Collect feedback

---

## Success Criteria for Phase 2

### Must Have ✅
- [ ] Gmail OAuth working end-to-end
- [ ] Emails syncing automatically
- [ ] AI classification >80% accurate
- [ ] Auto-entity creation working
- [ ] Email inbox UI functional

### Should Have 🎯
- [ ] Manual sync trigger
- [ ] Email search working
- [ ] AI reply generation
- [ ] Error handling robust
- [ ] Performance targets met

### Nice to Have 💡
- [ ] Email templates
- [ ] Bulk operations
- [ ] Advanced filters
- [ ] Email threading
- [ ] Attachment handling

---

**Document Maintained By:** Project Management  
**Next Review:** End of Week 1, Phase 2
