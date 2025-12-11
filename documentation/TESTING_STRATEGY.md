# Testing Strategy - Job Search AI Assistant

## 📋 Overview

This document outlines the comprehensive testing strategy for the Job Search AI Assistant backend system, covering all 7 microservices with unit tests, integration tests, and end-to-end (E2E) automated testing.

---

## 🎯 Testing Objectives

1. **Ensure Code Quality**: 70%+ code coverage across all services
2. **Validate Business Logic**: All service methods tested with edge cases
3. **Verify Integration**: Service-to-service communication validated
4. **Test E2E Workflows**: Complete user journeys automated
5. **Monitor Performance**: Track response times and resource usage
6. **Exception Handling**: All error scenarios covered

---

## 🏗️ Test Architecture

### Test Pyramid

```
       /\
      /E2E\         10% - End-to-End Tests (5 scenarios)
     /______\
    /        \
   /Integration\    30% - Integration Tests (50+ tests)
  /__________\
 /            \
/  Unit Tests  \   60% - Unit Tests (200+ tests)
/________________\
```

---

## 📦 Service-Specific Testing

### 1. Auth Service (Port 8081)

**Unit Tests** (Target: 40 tests)
- `AuthServiceTest.java`
  - User registration validation
  - Login flow with JWT generation
  - Password hashing verification
  - Profile retrieval
  - Token refresh logic

- `JwtServiceTest.java`
  - Token generation
  - Token validation
  - Token expiration
  - Claims extraction
  - Invalid token handling

- `UserServiceTest.java`
  - User CRUD operations
  - Email uniqueness validation
  - User profile updates
  - Password reset

**Integration Tests** (Target: 10 tests)
- Complete login flow
- JWT authentication with API gateway
- Unauthorized access scenarios
- Token refresh workflow

---

### 2. Email Service (Port 8082)

**Unit Tests** (Target: 50 tests)
- `EmailServiceTest.java`
  - Email retrieval and pagination
  - Email classification
  - Email search functionality
  
- `EmailSyncServiceTest.java`
  - Gmail API integration
  - OAuth token refresh
  - Bulk email sync
  - Duplicate detection

- `EmailClassificationServiceTest.java`
  - AI-based classification
  - Category mapping
  - Auto-creation logic (Company → Job → Application)
  - Status extraction

- `ApplicationServiceClientTest.java`
  - HTTP client mocking
  - Error handling
  - Retry logic
  - Response parsing

**Integration Tests** (Target: 15 tests)
- OAuth authentication flow
- Email sync with classification
- Auto-creation workflow
- RabbitMQ message publishing
- Database transactions

---

### 3. Application Service (Port 8083)

**Unit Tests** (Target: 80 tests)
- `CompanyServiceTest.java`
  - Company CRUD operations
  - Search and filtering
  - Duplicate detection
  - Validation

- `JobServiceTest.java`
  - Job opportunity CRUD
  - Status transitions
  - Filtering by company/status
  - Deadline management

- `ApplicationServiceTest.java`
  - Application lifecycle
  - Status updates
  - Statistics calculation
  - Timeline generation

- `InterviewServiceTest.java`
  - Interview scheduling
  - Reminder notifications
  - Feedback storage

- `TaskServiceTest.java`
  - Task creation and updates
  - Priority management
  - Due date tracking

**Integration Tests** (Target: 20 tests)
- Complete application workflow
- Statistics aggregation
- Email notification triggers
- Timeline consistency
- Status transition rules

---

### 4. Coach Service (Port 8085)

**Unit Tests** (Target: 45 tests)
- `ResumeServiceTest.java`
  - File upload validation
  - PDF parsing
  - Resume analysis
  - Storage management

- `PracticeServiceTest.java`
  - Session creation
  - Question generation
  - Answer evaluation
  - Progress tracking

- `SkillAnalysisServiceTest.java`
  - Skill extraction
  - Gap analysis
  - Recommendation generation
  - Progress monitoring

**Integration Tests** (Target: 10 tests)
- Resume upload and analysis
- Practice session workflow
- AI integration for analysis
- File storage operations

---

### 5. AI Service (Port 8086)

**Unit Tests** (Target: 30 tests)
- `GeminiServiceTest.java`
  - API request formatting
  - Response parsing
  - Error handling
  - Rate limiting

- `PromptServiceTest.java`
  - Prompt template generation
  - Context injection
  - Response formatting

**Integration Tests** (Target: 8 tests)
- Email classification requests
- Resume analysis requests
- Question generation
- API fallback scenarios

---

### 6. API Gateway (Port 8080)

**Integration Tests** (Target: 25 tests)
- Route mapping validation
- JWT filter integration
- CORS configuration
- Load balancing
- Circuit breaker
- Request/response logging

---

### 7. Common Module

**Unit Tests** (Target: 20 tests)
- DTO validation
- Exception handling
- Utility functions
- Constants validation

---

## 🔄 Integration Testing

### Database Integration
- PostgreSQL connection pooling
- Transaction rollback
- Flyway migrations
- Concurrent access

### Messaging Integration
- RabbitMQ message publishing
- Message consumption
- Dead letter queue
- Message acknowledgment

### Caching Integration
- Redis connection
- Cache hit/miss scenarios
- TTL validation
- Eviction policies

---

## 🌐 End-to-End Testing Scenarios

### Scenario 1: Complete Job Application Workflow
```
1. User Registration → 2. Login → 3. Create Company → 4. Create Job → 
5. Create Application → 6. Schedule Interview → 7. Add Task → 8. Get Statistics
```

**Assertions**:
- User ID generated
- JWT token valid
- Company created with correct data
- Job linked to company
- Application linked to job
- Interview scheduled
- Task created with correct priority
- Statistics accurate

---

### Scenario 2: Email-Driven Application Creation
```
1. Login → 2. OAuth Authorization → 3. Email Sync → 4. Email Classification → 
5. Auto-Create Application → 6. Verify Application → 7. Check Timeline
```

**Assertions**:
- OAuth token stored
- Emails fetched from Gmail
- Job-related emails classified
- Company created from email
- Job created from email
- Application auto-created
- Timeline entries generated

---

### Scenario 3: Interview Preparation Workflow
```
1. Login → 2. Upload Resume → 3. Get Skill Analysis → 4. Start Practice Session → 
5. Answer Questions → 6. Get Feedback → 7. Update Skills
```

**Assertions**:
- Resume parsed successfully
- Skills extracted
- Questions generated based on job
- Answers evaluated
- Feedback stored
- Skill progress updated

---

### Scenario 4: Comprehensive Statistics Dashboard
```
1. Login → 2. Create Multiple Applications → 3. Update Statuses → 
4. Get Overall Statistics → 5. Get Company-wise Stats → 6. Get Timeline
```

**Assertions**:
- Multiple applications created
- Status updates reflected
- Statistics calculated correctly
- Company-wise breakdown accurate
- Timeline chronological

---

### Scenario 5: Exception Handling Validation
```
1. Invalid Login → 2. Unauthorized Access → 3. Invalid Data → 
4. Resource Not Found → 5. Business Rule Violation
```

**Assertions**:
- 401 for invalid credentials
- 401 for missing/invalid token
- 400 for validation errors
- 404 for missing resources
- Custom error codes for business exceptions

---

## 🧪 Test Execution

### Local Testing
```bash
# Run all tests
./run_all_tests.sh

# Run unit tests only
mvn test

# Run integration tests
mvn verify -P integration-tests

# Run specific service tests
mvn test -pl auth-service
```

### CI/CD Pipeline
```yaml
stages:
  - build
  - unit-tests
  - integration-tests
  - e2e-tests
  - coverage-report
```

---

## 📊 Test Coverage Goals

| Service | Unit Tests | Integration Tests | Coverage Target |
|---------|-----------|-------------------|-----------------|
| Auth Service | 40 | 10 | 75% |
| Email Service | 50 | 15 | 70% |
| Application Service | 80 | 20 | 80% |
| Coach Service | 45 | 10 | 75% |
| AI Service | 30 | 8 | 70% |
| API Gateway | - | 25 | 60% |
| Common Module | 20 | - | 85% |
| **TOTAL** | **265** | **88** | **75%** |

---

## 🛠️ Testing Tools & Frameworks

### Unit Testing
- **JUnit 5**: Test framework
- **Mockito**: Mocking framework
- **AssertJ**: Fluent assertions
- **MockMvc**: REST controller testing

### Integration Testing
- **Spring Boot Test**: Integration test support
- **Testcontainers**: Docker containers for tests
- **WireMock**: HTTP API mocking
- **H2 Database**: In-memory database (optional)

### E2E Testing
- **REST Assured**: API testing
- **Cucumber** (Optional): BDD scenarios
- **JMeter** (Optional): Performance testing

### Coverage & Reporting
- **JaCoCo**: Code coverage
- **SonarQube**: Code quality analysis
- **Allure**: Test reporting

---

## 📝 Test Data Management

### Test Database
- Separate `job_assistant_test` schema
- Flyway migrations for test data
- Data cleanup after each test

### Test Credentials
```bash
# .test-credentials
TEST_EMAIL=shalinivashist0195@gmail.com
TEST_PASSWORD=Test@1234
TEST_USER_ID=12
```

### Mock Data
- `TestDataFactory.java`: Generate test entities
- `MockDataGenerator.java`: Bulk test data

---

## 🔍 Quality Gates

### Test Execution
- ✅ All unit tests pass
- ✅ All integration tests pass
- ✅ All E2E scenarios pass
- ✅ No critical SonarQube issues
- ✅ Code coverage ≥ 75%

### Performance Benchmarks
- ✅ API response time < 500ms (95th percentile)
- ✅ Database query time < 100ms
- ✅ Email sync < 30s for 100 emails

---

## 📈 Test Dashboard

### HTML Dashboard
**Location**: `test-results/test-summary-[timestamp].html`

**Features**:
- Real-time test execution status
- Service health monitoring
- Coverage visualization
- Test result breakdown
- Historical trends

**Access**: Open `run_all_tests.sh` output HTML file in browser

---

## 🚀 Continuous Improvement

### Test Maintenance
- Review failing tests weekly
- Update test data quarterly
- Refactor flaky tests immediately
- Add tests for new features

### Automation
- Run tests on every commit
- Scheduled nightly full test suite
- Performance regression testing
- Security vulnerability scanning

---

## 📚 Test Documentation

### Test Case Template
```java
/**
 * Test: [Test Name]
 * Scenario: [What is being tested]
 * Given: [Initial state]
 * When: [Action performed]
 * Then: [Expected outcome]
 */
@Test
@DisplayName("[Descriptive test name]")
void testMethodName() {
    // Arrange
    // Act
    // Assert
}
```

### Integration Test Template
```java
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@Testcontainers
class ServiceIntegrationTest {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15-alpine");
    
    // Tests
}
```

---

## ✅ Testing Checklist

### Before Release
- [ ] All unit tests passing (265 tests)
- [ ] All integration tests passing (88 tests)
- [ ] All E2E scenarios passing (5 scenarios)
- [ ] Code coverage ≥ 75%
- [ ] No critical/blocker issues in SonarQube
- [ ] Performance benchmarks met
- [ ] Security tests passed
- [ ] Test dashboard reviewed
- [ ] Documentation updated

---

## 🎯 Current Status

### Implemented
✅ **Test Infrastructure**: Scripts, framework setup  
✅ **E2E Test Script**: `run_all_tests.sh` with 12+ scenarios  
✅ **HTML Dashboard**: Interactive test results visualization  
✅ **Service Health Checks**: All 6 services monitored  

### In Progress
🔄 **Unit Tests**: Structure created, implementation pending  
🔄 **Integration Tests**: Test containers setup pending  

### Pending
❌ **Code Coverage**: JaCoCo configuration needed  
❌ **CI/CD Integration**: Pipeline setup pending  
❌ **Performance Tests**: JMeter scripts pending  

---

## 📞 Support & Contact

For questions about testing strategy:
- Review this document
- Check test examples in `src/test/java`
- Run `./run_all_tests.sh` for E2E validation

---

**Document Version**: 1.0  
**Last Updated**: December 10, 2025  
**Maintained By**: Development Team
