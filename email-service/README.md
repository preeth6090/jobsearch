# Email Service

**Service:** Email Integration Service  
**Port:** 8082  
**Purpose:** Gmail integration, email synchronization, and AI-powered email processing

---

## Overview

The Email Service handles:
- Gmail OAuth 2.0 authentication
- Incremental email synchronization
- AI-powered email classification and categorization
- Structured data extraction from job-related emails
- Periodic automatic sync scheduling

---

## Features

### Gmail OAuth Integration
- Secure OAuth 2.0 authorization flow
- Token encryption (AES-256)
- Automatic token refresh
- CSRF protection with state tokens

### Email Synchronization
- Incremental sync (only new emails)
- Configurable sync frequency (default: 30 minutes)
- Manual sync trigger
- Pagination support for large mailboxes
- Gmail API rate limit compliance

### AI-Powered Classification
- Job-related email detection
- Category classification (JD, Interview, Offer, Rejection, etc.)
- Structured data extraction (company, role, salary, dates, etc.)
- Confidence scoring
- Async processing

### Email Management
- List emails with filters (category, job-related)
- Pagination and sorting
- Email detail view
- Multi-tenant data isolation

---

## API Endpoints

### Email Accounts

#### POST /api/v1/email/accounts/connect/gmail
Initiate Gmail OAuth flow
```json
Response:
{
  "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?...",
  "state": "csrf-token"
}
```

#### POST /api/v1/email/accounts/oauth2/callback
Handle OAuth callback
```json
Request:
{
  "code": "authorization_code",
  "state": "csrf-token"
}
```

#### GET /api/v1/email/accounts
List connected email accounts

#### POST /api/v1/email/accounts/{id}/sync
Trigger manual email sync

#### DELETE /api/v1/email/accounts/{id}
Disconnect email account

### Emails

#### GET /api/v1/emails
List emails with filters
- Query params: `category`, `jobRelated`, `page`, `size`, `sort`

#### GET /api/v1/emails/{id}
Get email details

---

## Configuration

### Environment Variables
```bash
# Google OAuth
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:8080/api/v1/email/oauth2/callback

# Encryption
ENCRYPTION_SECRET_KEY=your_32_character_encryption_key

# Email Sync
EMAIL_SYNC_FREQUENCY_MINUTES=30
EMAIL_SYNC_BATCH_SIZE=100
EMAIL_SYNC_INITIAL_DAYS=30

# AI Service
AI_SERVICE_URL=http://localhost:8086
```

### Application Properties
See `src/main/resources/application.yml`

---

## Database Schema

### email_accounts
- Stores Gmail OAuth connections
- Encrypted access and refresh tokens
- Last sync timestamp

### emails
- Stores fetched emails
- Classification results
- Extracted data (JSONB)
- Processing status

---

## Running the Service

### Local Development
```bash
cd email-service
mvn spring-boot:run
```

### Docker
```bash
docker-compose up email-service
```

### Swagger UI
http://localhost:8082/swagger-ui.html

---

## Dependencies

- Spring Boot 3.2.1
- Spring Data JPA
- Spring Data Redis
- Spring AMQP (RabbitMQ)
- Google Gmail API
- Google OAuth Client
- PostgreSQL
- Flyway

---

## Architecture

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       ▼
┌─────────────────────┐
│ Email Controller    │
│ - OAuth endpoints   │
│ - Email listing     │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│ Email Service       │
│ - Account mgmt      │
│ - Email retrieval   │
└──────┬──────────────┘
       │
       ├──────────────────────┐
       │                      │
       ▼                      ▼
┌──────────────┐    ┌──────────────────┐
│ Gmail OAuth  │    │  Email Sync      │
│ Service      │    │  Service         │
│ - Token mgmt │    │  - Gmail API     │
│ - Encryption │    │  - Parsing       │
└──────────────┘    └────────┬─────────┘
                             │
                             ▼
                    ┌──────────────────┐
                    │ Classification   │
                    │ Service          │
                    │ - AI integration │
                    └──────────────────┘
```

---

## Security

- OAuth tokens encrypted with AES-256
- Multi-tenant data isolation (user_id scoping)
- CSRF protection in OAuth flow
- Automatic token refresh
- Secure token storage

---

## Monitoring

### Health Check
```bash
curl http://localhost:8082/actuator/health
```

### Metrics
```bash
curl http://localhost:8082/actuator/metrics
```

---

## Troubleshooting

### OAuth Errors
- Verify Google Cloud Project credentials
- Check redirect URI matches exactly
- Ensure scopes are correct

### Sync Issues
- Check Gmail API quota
- Verify token expiration
- Review sync logs

### Classification Errors
- Ensure AI Service is running
- Check network connectivity
- Review AI Service logs

---

**Maintained By:** Backend Team  
**Last Updated:** 2025-12-08
