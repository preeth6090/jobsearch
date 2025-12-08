# System Architecture Documentation

## Overview
AI-Powered Job Search Assistant - Microservices Architecture

**Last Updated:** 2025-12-08  
**Version:** 1.0.0  
**Java Version:** 21  
**Spring Boot Version:** 3.2.1

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         React Frontend (Port 3000)                    │  │
│  │  - TypeScript, Vite, Tailwind CSS                    │  │
│  │  - TanStack Query, Zustand                           │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Gateway Layer                             │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │      API Gateway (Port 8080) - Spring Cloud Gateway  │  │
│  │  - JWT Validation, CORS, Rate Limiting               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Auth Service │  │Email Service │  │ Job Service  │
│  Port 8081   │  │  Port 8082   │  │  Port 8083   │
└──────────────┘  └──────────────┘  └──────────────┘
        │                   │                   │
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Task Service │  │Coach Service │  │  AI Service  │
│  Port 8084   │  │  Port 8085   │  │  Port 8086   │
└──────────────┘  └──────────────┘  └──────────────┘
        │                   │                   │
        └───────────────────┴───────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  PostgreSQL  │  │    Redis     │  │  RabbitMQ    │
│  Port 5432   │  │  Port 6379   │  │  Port 5672   │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## Microservices Details

### 1. Auth Service (Port 8081)
**Purpose:** User authentication and authorization  
**Technology:** Spring Boot 3.2.1, Spring Security, JWT  
**Database:** PostgreSQL  

**Endpoints:**
- POST `/api/v1/auth/register` - User registration
- POST `/api/v1/auth/login` - User login
- POST `/api/v1/auth/refresh` - Refresh access token
- GET `/api/v1/auth/profile` - Get user profile
- PUT `/api/v1/auth/profile` - Update user profile

**Status:** ✅ COMPLETE

---

### 2. Email Integration Service (Port 8082)
**Purpose:** Gmail integration and email processing  
**Technology:** Spring Boot, Gmail API, RabbitMQ  
**Database:** PostgreSQL  
**Cache:** Redis  

**Endpoints:**
- GET `/api/v1/email/accounts` - List email accounts
- POST `/api/v1/email/accounts/connect` - Connect Gmail
- POST `/api/v1/email/accounts/{id}/sync` - Sync emails
- GET `/api/v1/emails` - List classified emails

**Status:** 🔄 IN PROGRESS (Phase 2)

---

### 3. Application Service (Port 8083)
**Purpose:** Job application tracking and pipeline management  
**Technology:** Spring Boot, Spring Data JPA  
**Database:** PostgreSQL  
**Cache:** Redis  

**Endpoints:**
- GET `/api/v1/applications` - List applications
- POST `/api/v1/applications` - Create application
- GET `/api/v1/applications/{id}` - Get application details
- PUT `/api/v1/applications/{id}` - Update application
- GET `/api/v1/applications/{id}/timeline` - Get timeline

**Status:** 🔄 IN PROGRESS (Phase 2)

---

### 4. Task Service (Port 8084)
**Purpose:** Task and reminder management  
**Technology:** Spring Boot, RabbitMQ  
**Database:** PostgreSQL  

**Endpoints:**
- GET `/api/v1/tasks` - List tasks
- POST `/api/v1/tasks` - Create task
- PATCH `/api/v1/tasks/{id}/complete` - Complete task
- GET `/api/v1/tasks/summary/today` - Daily summary

**Status:** 📋 PLANNED (Phase 3)

---

### 5. Interview Coach Service (Port 8085)
**Purpose:** Interview preparation and coaching  
**Technology:** Spring Boot, Apache PDFBox  
**Database:** PostgreSQL  

**Endpoints:**
- POST `/api/v1/coach/resume` - Upload resume
- POST `/api/v1/coach/sessions` - Start practice session
- POST `/api/v1/coach/sessions/{id}/answers` - Submit answer
- GET `/api/v1/coach/insights` - Get insights

**Status:** 📋 PLANNED (Phase 4)

---

### 6. AI Orchestration Service (Port 8086)
**Purpose:** AI integration with Google Gemini  
**Technology:** Spring Boot, WebFlux, Redis  
**Cache:** Redis  

**Internal Endpoints:**
- POST `/ai/email/parse` - Parse email content
- POST `/ai/jd/parse` - Parse job description
- POST `/ai/coach/generateQuestions` - Generate questions
- POST `/ai/coach/evaluateAnswer` - Evaluate answer

**Status:** ✅ COMPLETE

---

## Data Layer

### PostgreSQL Database
**Version:** 15  
**Port:** 5432  
**Database:** job_assistant  

**Tables:** 14 tables (see database schema document)

### Redis Cache
**Version:** 7  
**Port:** 6379  
**Usage:** 
- Session management
- API response caching
- Gemini API response caching (60-minute TTL)

### RabbitMQ
**Version:** 3.12  
**Port:** 5672 (AMQP), 15672 (Management UI)  
**Usage:**
- Async email processing
- Task scheduling
- Event-driven communication

---

## Security Architecture

### Authentication Flow
1. User submits credentials to Auth Service
2. Auth Service validates and generates JWT tokens
3. Access token (24h) and refresh token (7d) returned
4. Client includes access token in Authorization header
5. API Gateway validates JWT before routing

### Multi-Tenancy
- All database tables include `user_id` column
- Row-level security enforced at service layer
- Each user sees only their own data

### Token Storage
- OAuth tokens encrypted with AES-256
- Stored in `email_accounts` table
- Auto-refresh before expiry

---

## External Integrations

### Google Gemini API
**Model:** gemini-1.5-flash (free tier)  
**Usage:**
- Email classification and parsing
- JD analysis and matching
- Interview question generation
- Answer evaluation

**Rate Limits:**
- 60 requests/minute
- 1500 requests/day (free tier)

### Gmail API
**Version:** v1  
**Authentication:** OAuth 2.0  
**Scopes:**
- gmail.readonly
- gmail.modify

**Rate Limits:**
- 1 billion quota units/day (free tier)
- Incremental sync to minimize API calls

---

## Deployment Architecture

### Local Development
- Docker Compose orchestration
- Hot reload for backend (Spring Boot DevTools)
- Hot reload for frontend (Vite HMR)

### Production (Planned - AWS)
- **Compute:** ECS/EKS
- **Database:** RDS PostgreSQL
- **Cache:** ElastiCache Redis
- **Queue:** Amazon MQ (RabbitMQ)
- **Storage:** S3 for files
- **Load Balancer:** ALB
- **Monitoring:** CloudWatch, Prometheus, Grafana

---

## Technology Stack

### Backend
- Java 21
- Spring Boot 3.2.1
- Spring Cloud Gateway 4.1+
- Spring Security 6.2+
- Spring Data JPA
- PostgreSQL 15
- Redis 7
- RabbitMQ 3.12
- Flyway (migrations)
- JWT (authentication)
- Lombok, MapStruct

### Frontend
- React 18
- TypeScript 5
- Vite 5
- Tailwind CSS 3
- TanStack Query 5
- Zustand 4
- React Router 6
- Axios

### DevOps
- Docker & Docker Compose
- Maven 3.8+
- GitHub Actions (planned)

---

## Performance Considerations

### Caching Strategy
- Redis for frequently accessed data
- Gemini API responses cached (60 min)
- Database query result caching

### Database Optimization
- Indexes on user_id for multi-tenant queries
- Indexes on frequently queried fields
- Connection pooling (HikariCP)

### Async Processing
- Email sync via RabbitMQ
- Task generation via message queue
- Non-blocking AI API calls

---

## Monitoring & Logging

### Application Monitoring
- Spring Boot Actuator endpoints
- Health checks for all services
- Metrics exposed for Prometheus

### Logging
- SLF4J + Logback
- Structured logging (JSON format)
- Log levels: DEBUG (dev), INFO (prod)

---

## Scalability

### Horizontal Scaling
- Stateless services (can scale independently)
- Load balancing via API Gateway
- Database connection pooling

### Vertical Scaling
- Configurable JVM heap size
- Database resource allocation
- Redis memory limits

---

## Disaster Recovery

### Backup Strategy
- Daily PostgreSQL backups
- Point-in-time recovery enabled
- Redis persistence (RDB + AOF)

### High Availability
- Multi-AZ deployment (production)
- Database replication
- Redis cluster mode

---

**Document Maintained By:** AI Development Team  
**Next Review Date:** After Phase 2 completion
