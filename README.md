# 🚀 AI-Powered Job Search Assistant

> **Intelligent job search automation with AI-powered email processing, application tracking, and interview coaching**

[![Java](https://img.shields.io/badge/Java-17-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.1-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🎯 Overview

The **AI-Powered Job Search Assistant** is a comprehensive microservices-based application that automates and streamlines the job search process. It uses AI to read job-related emails, extract information, track applications, manage tasks, and provide interview coaching.

### Key Capabilities

- 📧 **Smart Email Processing**: Automatically reads Gmail, classifies job-related emails, and extracts structured data
- 📊 **Application Pipeline**: Track applications through stages (Saved → Applied → Screening → Technical → HR → Offer)
- ✅ **Task Automation**: Auto-generate tasks for resume requests, follow-ups, and interview preparation
- 🎓 **Interview Coach**: AI-powered practice questions, answer evaluation, and strength/weakness analysis
- 📈 **Insights Dashboard**: Track progress, identify patterns, and get personalized recommendations
- 🤖 **AI-Powered**: Uses Google Gemini for intelligent parsing, matching, and coaching

---

## ✨ Features

### Phase 1 - Foundation ✅
- [x] Multi-tenant architecture with user isolation
- [x] JWT-based authentication
- [x] User registration and login
- [x] Profile management
- [x] PostgreSQL database with Flyway migrations
- [x] Docker Compose setup for local development

### Phase 2 - Email Integration (In Progress)
- [ ] Gmail OAuth integration
- [ ] Incremental email sync
- [ ] AI-powered email classification
- [ ] Automatic entity creation (companies, jobs, applications)
- [ ] AI-generated reply suggestions

### Phase 3 - Core Features
- [ ] Application pipeline management
- [ ] Kanban board UI
- [ ] Task and reminder system
- [ ] Daily summary generation
- [ ] Timeline and interaction tracking

### Phase 4 - AI Features
- [ ] JD parsing and match scoring
- [ ] Tailored email generation
- [ ] Resume parsing
- [ ] Interview question generation
- [ ] Answer evaluation with feedback
- [ ] Strength/weakness analysis

### Phase 5 - Polish & Testing
- [ ] Beautiful Apple-inspired UI
- [ ] Comprehensive testing (>80% coverage)
- [ ] Performance optimization
- [ ] Complete API documentation

---

## 🏗️ Architecture

### Microservices

```
┌─────────────────┐
│  React Frontend │
└────────┬────────┘
         │
    ┌────▼────┐
    │ Gateway │
    └────┬────┘
         │
    ┌────┴────────────────────────────────────┐
    │                                         │
┌───▼───┐  ┌──────┐  ┌─────┐  ┌──────┐  ┌───────┐
│ Auth  │  │Email │  │ Job │  │ Task │  │ Coach │
│Service│  │Service│  │Service│  │Service│  │Service│
└───┬───┘  └──┬───┘  └──┬──┘  └──┬───┘  └───┬───┘
    │         │         │        │          │
    └─────────┴─────────┴────────┴──────────┘
              │                   │
         ┌────▼────┐         ┌───▼───┐
         │   AI    │         │ Redis │
         │ Service │         │ Cache │
         └─────────┘         └───────┘
              │
         ┌────▼────────┐
         │ PostgreSQL  │
         │  Database   │
         └─────────────┘
```

### Services

| Service | Port | Description |
|---------|------|-------------|
| **API Gateway** | 8080 | Routes requests, JWT validation, CORS |
| **Auth Service** | 8081 | User authentication, registration, JWT |
| **Email Service** | 8082 | Gmail integration, email sync, AI classification |
| **Application Service** | 8083 | Job/application CRUD, pipeline management |
| **Task Service** | 8084 | Task management, daily summaries |
| **Coach Service** | 8085 | Interview coaching, resume parsing |
| **AI Service** | 8086 | Gemini API integration, prompt orchestration |
| **Frontend** | 3000 | React SPA |

---

## 🛠️ Tech Stack

### Backend
- **Java 17** - Modern Java with virtual threads support
- **Spring Boot 3.2.1** - Microservices framework
- **Spring Cloud Gateway** - API Gateway
- **Spring Security** - Authentication & authorization
- **Spring Data JPA** - Database access
- **PostgreSQL 15** - Primary database
- **Redis 7** - Caching layer
- **RabbitMQ 3.12** - Message queue
- **Flyway** - Database migrations
- **JWT** - Token-based authentication
- **Lombok** - Boilerplate reduction
- **MapStruct** - Object mapping

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Beautiful components
- **TanStack Query** - Server state management
- **Zustand** - Client state management
- **React Router** - Routing

### AI & External APIs
- **Google Gemini API** - LLM for AI features
- **Gmail API** - Email integration

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Local orchestration
- **Maven** - Build tool
- **GitHub Actions** - CI/CD (planned)

---

## 📦 Prerequisites

- **Java 17+** ([Download](https://www.oracle.com/java/technologies/downloads/))
- **Maven 3.8+** ([Download](https://maven.apache.org/download.cgi))
- **Node.js 18+** ([Download](https://nodejs.org/))
- **Docker & Docker Compose** ([Download](https://www.docker.com/products/docker-desktop))
- **Google Cloud Account** (for Gmail & Gemini APIs)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd JobSearchAIAssistant
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and configure:
- Database credentials
- JWT secret (generate a secure 256-bit key)
- Google OAuth credentials ([Setup Guide](https://developers.google.com/gmail/api/quickstart/java))
- Gemini API key ([Get API Key](https://ai.google.dev/))

### 3. Start Infrastructure with Docker Compose

```bash
# Start PostgreSQL, Redis, RabbitMQ
docker-compose up -d postgres redis rabbitmq

# Wait for services to be healthy (check with docker-compose ps)
```

### 4. Build the Project

```bash
# Build all microservices
mvn clean install

# Or build specific service
cd auth-service
mvn clean install
```

### 5. Run Services Locally

**Option A: Using Docker Compose (Recommended)**
```bash
# Build and start all services
docker-compose up --build
```

**Option B: Run Individually (for development)**
```bash
# Terminal 1 - Auth Service
cd auth-service
mvn spring-boot:run

# Terminal 2 - Application Service
cd application-service
mvn spring-boot:run

# Terminal 3 - Frontend
cd frontend
npm install
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **Swagger UI (Auth)**: http://localhost:8081/swagger-ui.html
- **RabbitMQ Management**: http://localhost:15672 (admin/changeme_rabbitmq_password)

### 7. Test the API

```bash
# Register a new user
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "fullName": "John Doe"
  }'

# Login
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

---

## 📁 Project Structure

```
JobSearchAIAssistant/
├── api-gateway/              # API Gateway service
├── auth-service/             # Authentication service
├── email-service/            # Email integration service
├── application-service/      # Job & application service
├── task-service/             # Task & reminder service
├── coach-service/            # Interview coach service
├── ai-service/               # AI orchestration service
├── common/                   # Shared utilities & DTOs
├── frontend/                 # React frontend
├── db/
│   └── migrations/           # Flyway SQL migrations
├── docker-compose.yml        # Docker Compose configuration
├── pom.xml                   # Parent POM
├── .env.example              # Environment variables template
└── README.md                 # This file
```

---

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login user |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/auth/profile` | Get user profile |
| PUT | `/api/v1/auth/profile` | Update user profile |

### Application Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/applications` | List all applications |
| POST | `/api/v1/applications` | Create application |
| GET | `/api/v1/applications/{id}` | Get application details |
| PUT | `/api/v1/applications/{id}` | Update application |
| DELETE | `/api/v1/applications/{id}` | Delete application |
| GET | `/api/v1/applications/{id}/timeline` | Get application timeline |

For complete API documentation, visit the Swagger UI at http://localhost:8080/swagger-ui.html

---

## 🔧 Development

### Running Tests

```bash
# Run all tests
mvn test

# Run tests for specific service
cd auth-service
mvn test

# Run with coverage
mvn clean test jacoco:report
```

### Database Migrations

```bash
# Migrations run automatically on startup
# To create a new migration:
# 1. Create file: db/migrations/V{version}__{description}.sql
# 2. Restart the application
```

### Code Style

- Follow Java coding conventions
- Use Lombok to reduce boilerplate
- Write meaningful commit messages
- Add JavaDoc for public APIs

---

## 🧪 Testing

### Test Coverage Goals
- Unit tests: >80% coverage
- Integration tests for all endpoints
- E2E tests for critical user flows

### Test Data
- Seed data is automatically loaded from `V2__seed_data.sql`
- Test user: `test@example.com` / `Test@1234`

---

## 🚢 Deployment

### Local (Docker Compose)
```bash
docker-compose up --build
```

### Production (AWS - Planned)
- ECS/EKS for container orchestration
- RDS PostgreSQL for database
- ElastiCache Redis for caching
- Amazon MQ for RabbitMQ
- S3 for file storage
- CloudWatch for monitoring

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- Spring Boot team for the excellent framework
- React team for the frontend library
- All open-source contributors

---

## 📞 Support

For questions or issues:
- Create an issue on GitHub
- Email: support@jobassistant.com

---

**Built with ❤️ using Spring Boot, React, and Google Gemini AI**
