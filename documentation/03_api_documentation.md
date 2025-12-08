# API Documentation

**Version:** 1.0.0  
**Base URL (Local):** `http://localhost:8080/api/v1`  
**Base URL (Production):** `https://api.jobassistant.com/api/v1`  
**Last Updated:** 2025-12-08

---

## Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT authentication.

### Request Header
```
Authorization: Bearer <ACCESS_TOKEN>
```

### Token Expiration
- **Access Token:** 24 hours
- **Refresh Token:** 7 days

---

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "timestamp": "2025-12-08T12:49:26Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": ["Additional error details"]
  },
  "timestamp": "2025-12-08T12:49:26Z"
}
```

---

## Auth Service Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "fullName": "John Doe",
  "phone": "+91-9876543210",
  "currentRole": "Software Engineer",
  "yearsOfExperience": 5,
  "preferredLocations": ["Bangalore", "Remote"],
  "expectedCtc": 2500000.00
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": 1,
      "email": "user@example.com",
      "fullName": "John Doe",
      "phone": "+91-9876543210",
      "currentRole": "Software Engineer",
      "yearsOfExperience": 5,
      "preferredLocations": ["Bangalore", "Remote"],
      "expectedCtc": 2500000.00
    }
  },
  "message": "User registered successfully"
}
```

---

### POST /auth/login
Authenticate user and get JWT tokens.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": {
      "id": 1,
      "email": "user@example.com",
      "fullName": "John Doe"
    }
  },
  "message": "Login successful"
}
```

---

### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "tokenType": "Bearer",
    "expiresIn": 86400,
    "user": { ... }
  }
}
```

---

### GET /auth/profile
Get current user's profile.

**Headers:**
```
Authorization: Bearer <ACCESS_TOKEN>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "phone": "+91-9876543210",
    "currentRole": "Software Engineer",
    "yearsOfExperience": 5,
    "preferredLocations": ["Bangalore", "Remote"],
    "expectedCtc": 2500000.00
  }
}
```

---

### PUT /auth/profile
Update user profile.

**Request Body:**
```json
{
  "fullName": "John Updated Doe",
  "phone": "+91-9876543211",
  "currentRole": "Senior Software Engineer",
  "yearsOfExperience": 6,
  "preferredLocations": ["Bangalore", "Hyderabad", "Remote"],
  "expectedCtc": 3000000.00
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": { ... },
  "message": "Profile updated successfully"
}
```

---

## Email Service Endpoints (Phase 2)

### GET /email/accounts
List connected email accounts.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "provider": "gmail",
      "emailAddress": "user@gmail.com",
      "isActive": true,
      "lastSyncAt": "2025-12-08T10:30:00Z"
    }
  ]
}
```

---

### POST /email/accounts/connect
Initiate Gmail OAuth connection.

**Response:**
```json
{
  "success": true,
  "data": {
    "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?..."
  },
  "message": "Redirect user to authUrl"
}
```

---

### POST /email/accounts/{id}/sync
Trigger manual email sync.

**Response:**
```json
{
  "success": true,
  "data": {
    "syncId": "sync-123",
    "status": "in_progress",
    "emailsProcessed": 0
  },
  "message": "Email sync started"
}
```

---

### GET /email/emails
List classified emails.

**Query Parameters:**
- `category` - Filter by category (JD, INTERVIEW, OFFER, etc.)
- `page` - Page number (default: 0)
- `size` - Page size (default: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "subject": "Interview Invitation - Google",
        "from": "recruiter@google.com",
        "receivedAt": "2025-12-08T09:00:00Z",
        "category": "INTERVIEW",
        "isJobRelated": true,
        "extractedData": {
          "company": "Google",
          "role": "Senior Backend Engineer",
          "interviewDate": "2025-12-10T14:00:00Z"
        }
      }
    ],
    "totalElements": 50,
    "totalPages": 3,
    "currentPage": 0
  }
}
```

---

## Application Service Endpoints (Phase 2)

### GET /applications
List all applications with filters.

**Query Parameters:**
- `status` - Filter by status
- `page` - Page number
- `size` - Page size
- `sort` - Sort field (default: updatedAt,desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "content": [
      {
        "id": 1,
        "company": {
          "id": 1,
          "name": "Google",
          "logo": "https://..."
        },
        "jobOpportunity": {
          "id": 1,
          "title": "Senior Backend Engineer",
          "location": "Bangalore",
          "matchScore": 85
        },
        "status": "technical",
        "appliedDate": "2025-12-01",
        "recruiter": {
          "name": "Sarah Johnson",
          "email": "sarah.j@google.com"
        },
        "updatedAt": "2025-12-08T10:00:00Z"
      }
    ],
    "totalElements": 5,
    "totalPages": 1
  }
}
```

---

### POST /applications
Create a new application.

**Request Body:**
```json
{
  "companyId": 1,
  "jobOpportunityId": 1,
  "status": "saved",
  "recruiterName": "Sarah Johnson",
  "recruiterEmail": "sarah.j@google.com",
  "notes": "Referred by John"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": { ... },
  "message": "Application created successfully"
}
```

---

### GET /applications/{id}
Get application details.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "company": { ... },
    "jobOpportunity": { ... },
    "status": "technical",
    "appliedDate": "2025-12-01",
    "recruiter": { ... },
    "notes": "...",
    "createdAt": "2025-12-01T10:00:00Z",
    "updatedAt": "2025-12-08T10:00:00Z"
  }
}
```

---

### PUT /applications/{id}
Update application.

**Request Body:**
```json
{
  "status": "managerial",
  "notes": "Technical round cleared"
}
```

---

### GET /applications/{id}/timeline
Get application timeline.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "type": "interaction",
      "timestamp": "2025-12-02T10:30:00Z",
      "title": "Email from recruiter",
      "description": "Technical interview invitation",
      "metadata": { ... }
    },
    {
      "type": "interview",
      "timestamp": "2025-12-10T14:00:00Z",
      "title": "Technical Interview",
      "description": "Video call with John Smith",
      "metadata": { ... }
    }
  ]
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Invalid input data |
| UNAUTHORIZED | 401 | Missing or invalid token |
| RESOURCE_NOT_FOUND | 404 | Resource not found |
| BUSINESS_ERROR | 400 | Business logic error |
| INTERNAL_SERVER_ERROR | 500 | Server error |
| INVALID_TOKEN | 401 | Token expired or invalid |

---

## Rate Limiting

- **Auth endpoints:** 10 requests/minute per IP
- **API endpoints:** 100 requests/minute per user
- **Email sync:** 1 request/30 minutes per account

---

## Pagination

All list endpoints support pagination:

**Query Parameters:**
- `page` - Page number (0-indexed)
- `size` - Items per page (default: 20, max: 100)
- `sort` - Sort field and direction (e.g., `createdAt,desc`)

**Response:**
```json
{
  "content": [ ... ],
  "totalElements": 100,
  "totalPages": 5,
  "currentPage": 0,
  "pageSize": 20
}
```

---

## Testing

### Swagger UI
- Auth Service: http://localhost:8081/swagger-ui.html
- Email Service: http://localhost:8082/swagger-ui.html
- Application Service: http://localhost:8083/swagger-ui.html

### Postman Collection
Available in `/documentation/postman/` directory.

---

**Document Maintained By:** API Team  
**Next Update:** After Phase 2 completion
