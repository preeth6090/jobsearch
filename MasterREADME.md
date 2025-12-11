# 🚀 AI-Powered Job Search Assistant

> **An intelligent, personal Job Search Copilot**  
> Automates email reading, application tracking, follow-ups, and interview preparation using AI.

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Core Features](#-core-features)
  - [Email Intelligence](#email-intelligence)
  - [Application & Pipeline Intelligence](#application--pipeline-intelligence)
  - [Tasks, Daily Summary & Planning](#tasks-daily-summary--planning)
  - [HR Call Notes](#hr-call-notes-phase-1)
  - [JD Analyzer & Semi-Auto Apply](#jd-analyzer--semi-auto-apply)
  - [AI Interview Coach](#ai-interview-coach)
  - [Strengths, Weaknesses & Insights](#strengths-weaknesses--insights)
- [Architecture](#-architecture)
  - [C4 Context & Containers](#c4-context--containers)
  - [Microservices](#microservices)
  - [Frontend Application](#frontend-application)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
  - [Backend (Microservices)](#backend-microservices)
  - [Frontend (React SPA)](#frontend-react-spa)
- [API Overview](#-api-overview)
- [Development & Testing](#-development--testing)
- [Roadmap](#-roadmap)
- [License](#-license)
- [Support](#-support)

---

## 🎯 Overview

The **AI-Powered Job Search Assistant** is a **full-stack, microservices-based** system that acts as a personal job search COO:

- Reads and understands job-related emails (Gmail).
- Extracts job details (company, role, interview schedule, CTC, actions).
- Automatically creates and updates job applications, tasks, and reminders.
- Tracks all recruiter interactions (emails, calls, notes).
- Provides AI-driven interview practice and feedback.
- Surfaces strengths, weaknesses, and insights via dashboards.
- Offers a modern, “Apple-style” responsive web UI.

It is built to be:

- **Modular** (Spring Boot microservices)
- **AI-first** (pluggable LLM via AI Orchestration)
- **Integration-ready** (for future Python AI service, browser extension, and mobile apps)

---

## ✨ Core Features

### Email Intelligence

- Connects to **Gmail** via OAuth.
- Periodically **syncs emails** (incremental).
- Classifies emails as:
  - Job-related vs non-job-related
  - JD / Opportunity, Resume Request, Interview Schedule, Follow-up, Offer, Rejection
- Extracts structured data:
  - Company, Role, Location
  - CTC / salary hints
  - Interview date/time/mode
  - Recruiter details
  - Required actions
- Automatically creates:
  - `Company`
  - `JobOpportunity`
  - `Application`
  - `Interaction` (email)
  - `Task` (follow-up, resume, confirmation, prep)
- Generates **AI-drafted replies** and follow-up emails (user-editable).

---

### Application & Pipeline Intelligence

- Maintains a complete **application pipeline**:

  `Saved → Applied → Screening → Technical → Managerial → HR → Offer → Rejected`

- Auto-updates application stage based on:
  - New emails
  - HR call notes
  - Interview booking / completion
- Maintains a **chronological timeline** of interactions per application.
- Provides **“next best action”** suggestions (e.g., follow up, prepare specific topics).
- Frontend:
  - Kanban view (`/app/applications`)
  - Application detail view with:
    - Overview
    - Timeline
    - Interviews
    - Tasks
    - JD & match score

---

### Tasks, Daily Summary & Planning

- Automatically creates tasks for:
  - Resume/details requests
  - Follow-ups
  - Interview confirmation
  - Interview preparation
- Provides a **Task Center** (`/app/tasks`) with:
  - All / Today / Upcoming / Overdue views
  - Filters, search, link to related application
- Generates:
  - **Daily summary** (what happened today)
  - **Next-day plan** (priority tasks, interviews, follow-ups)
- Exposed via `/dashboard/summary` and surfaced in the UI dashboard.

---

### HR Call Notes (Phase-1)

- Allows **manual entry** of HR call notes from the UI:
  - What was discussed
  - Next steps
  - Expected follow-up dates
- AI extracts:
  - Updated application stage
  - Follow-up timelines
  - Actions required
- System automatically:
  - Updates `Application` stage
  - Creates follow-up `Task`s

---

### JD Analyzer & Semi-Auto Apply

- Dedicated **JD Analyzer** screen (`/app/jd-analyzer`) where user can:
  - Paste a JD or upload mock content
- AI:
  - Parses JD for **skills**, **responsibilities**, **seniority signals**
  - Computes **match score** against the user profile/resume
  - Identifies gaps and priorities
  - Generates tailored recruiter email
- One-click action:
  - Create `JobOpportunity` + `Application` in `Saved` stage
  - Pre-fill relevant fields for semi-auto apply

---

### AI Interview Coach

- Ingests user’s **resume/profile**.
- Generates **practice questions** based on:
  - Role (e.g., “Senior Java Backend Engineer”)
  - Skill set (Java, Spring Boot, microservices, system design, etc.)
  - Seniority
- Practice workflow:
  1. User starts a **session** (`/coach/sessions`).
  2. System asks a question.
  3. User answers via **text** (Phase-1).
  4. AI (via Gemini / LLM) evaluates:
     - Strengths
     - Weaknesses
     - Score
     - Suggested improved answer
  5. System tracks patterns of weak areas.
- Future (architecture-ready): **voice mode** with real-time transcription and TTS.

---

### Strengths, Weaknesses & Insights

- Aggregates user’s:
  - Resume & profile data
  - Interview practice performance
  - Job pipeline statistics
- AI compares capabilities vs **market expectations** and **trending topics** (via web search).
- Generates:
  - Strengths & weaknesses summary
  - Recommended areas of focus
  - Improvement plans
- Insights UI (`/app/insights`) includes:
  - Conversion funnel (applied → interview → offer)
  - Time-to-response charts
  - Source effectiveness
  - Score trends over time

---

## 🏗 Architecture

### C4 Context & Containers

**Actors**

- Job Seeker (user)
- Gmail API
- AI / LLM provider (e.g., Google Gemini)
- Web Search API
- Calendar provider (future)

**Containers**

- **React Frontend (SPA)**  
  Modern responsive UI, dashboards, interview coach, JD analyzer, settings.

- **API Gateway (Spring Cloud Gateway)**  
  Entry point for all backend traffic; does JWT validation and routes to microservices.

- **Auth Service**  
  User authentication, JWT issuance, profile endpoints.

- **Email Integration Service**  
  Gmail OAuth, email syncing, AI‐based parsing.

- **Job & Application Service**  
  Companies, Job Opportunities, Applications, Interactions, Interviews, pipeline.

- **Task & Reminder Service**  
  Task creation, scheduling, daily summaries, next-day plans.

- **Interview Coach Service**  
  Resume ingestion, practice sessions, answer evaluation, strengths/weaknesses.

- **AI Orchestration Service**  
  Central LLM integration (Gemini or others), prompt engineering, web search calls.

- **Database (PostgreSQL)**  
  Relational store for all entities.

- **Redis / RabbitMQ (optional/for scaling)**  
  Caching and messaging (events, outbox patterns).

---

### Microservices

| Service             | Port | Status | Description                                              |
|---------------------|------|--------|----------------------------------------------------------|
| `api-gateway`       | 8080 | 🔴 NOT IMPLEMENTED | Routes HTTP traffic, JWT validation, CORS               |
| `auth-service`      | 8081 | ✅ IMPLEMENTED | Auth, registration, login, profile                      |
| `email-service`     | 8082 | 🟡 PARTIAL | Gmail integration, email sync, AI classification        |
| `application-service` | 8083 | 🔴 NOT IMPLEMENTED | Companies, jobs, applications, timelines             |
| `task-service`      | 8084 | 🔴 NOT IMPLEMENTED | Tasks, reminders, daily summaries                       |
| `coach-service`     | 8085 | 🔴 NOT IMPLEMENTED | Interview coach sessions, answer evaluations            |
| `ai-service`        | 8086 | ✅ IMPLEMENTED | AI orchestration, Gemini API, web search integration    |
| `frontend`          | 3000 | ✅ IMPLEMENTED | React SPA (with mock data)                              |

**Current Status:**
- ✅ **Implemented:** auth-service, ai-service, frontend (UI only with mock data)
- 🟡 **Partial:** email-service (OAuth and sync logic started, needs completion)
- 🔴 **Not Implemented:** api-gateway, application-service, task-service, coach-service

---

## 🧬 Tech Stack

### Backend

- **Language:** Java 21
- **Frameworks:**
  - Spring Boot 3.x
  - Spring Cloud Gateway
  - Spring Security (JWT)
  - Spring Data JPA
  - Spring Validation
  - Spring Scheduler
- **Data & Infra:**
  - PostgreSQL 15
  - Redis 7 (cache)
  - RabbitMQ 3.x (message broker)
  - Flyway (DB migrations)
- **AI & Integrations:**
  - Google Gemini API (LLM)
  - Gmail API (email)
  - Web search API (for trending questions)
- **Build & DevOps:**
  - Maven
  - Docker & Docker Compose
  - (Planned) GitHub Actions for CI/CD
- **Utilities:**
  - MapStruct
  - Lombok
  - JUnit, Mockito

### Frontend

- **Core:** React 18, TypeScript, Vite
- **Routing & Data:** TanStack Router, TanStack Query
- **State:** React Query (server state), Zustand (UI/global state)
- **UI & Styling:**
  - Tailwind CSS
  - Ant Design
  - Framer Motion
  - Magic UI, React Bits, 21st.dev components
- **Charts & Tables:**
  - Tremor + Recharts
  - TanStack Table
- **Testing & Mocking:**
  - Vitest
  - React Testing Library
  - Playwright or Cypress
  - MSW (Mock Service Worker)

---

## 📁 Project Structure

```text
JobSearchAIAssistant/
├── api-gateway/              # API Gateway service
├── auth-service/             # Authentication (JWT + profiles)
├── email-service/            # Gmail integration & parsing
├── application-service/      # Companies, jobs, applications, interactions, interviews
├── task-service/             # Tasks, reminders, summary generation
├── coach-service/            # Interview coach, sessions, insights
├── ai-service/               # AI orchestration (LLM + web search)
├── common/                   # Shared DTOs, utilities, error models
├── frontend/                 # React + TypeScript SPA
├── db/
│   └── migrations/           # Flyway SQL migrations
├── docker-compose.yml        # Local env (Postgres, Redis, RabbitMQ, services)
├── pom.xml                   # Parent Maven POM
├── .env.example              # Environment variables template
└── README.md                 # Master README (this file)
src/
├── app/              # main.tsx, AppProviders, routing setup
├── features/         # auth, dashboard, applications, tasks, jdAnalyzer, interviewCoach, ...
├── components/       # shared UI/layout/feedback/data-display/charts/tables
├── layouts/          # PublicLayout, AuthLayout, SettingsLayout
├── lib/              # apiClient, logger, theme, utils
├── mocks/            # MSW handlers
├── styles/           # Tailwind/global CSS
└── config/           # env, config helpers
✅ Prerequisites

Java 21

Maven 3.8+

Node.js 18+

npm or yarn

Docker & Docker Compose

Google Cloud project (for Gmail & Gemini credentials)

🚀 Getting Started
Backend (Microservices)

Clone the repo

git clone <repository-url>
cd JobSearchAIAssistant


Configure environment

cp .env.example .env


Set:

PostgreSQL credentials

Redis / RabbitMQ (if used)

JWT secret (strong 256-bit key)

Gmail OAuth client ID/secret

Gemini API key

Start infrastructure

docker-compose up -d postgres redis rabbitmq
# Verify: docker-compose ps


Build all backend services

mvn clean install


Run services

Option A: All via Docker Compose

docker-compose up --build


Option B: Individually for dev

cd auth-service
mvn spring-boot:run
# Repeat for other services as needed

Frontend (React SPA)

Install dependencies

cd frontend
npm install


Run dev server

npm run dev


Open UI

http://localhost:3000

Configure API base URL

Set VITE_API_BASE_URL in frontend/.env (e.g., http://localhost:8080/api).

📡 API Overview

High-level REST endpoints (through Gateway /api/...):

Auth

POST /auth/register

POST /auth/login

GET /auth/profile

PUT /auth/profile

Email

GET /email/status

POST /email/connect

POST /email/sync

Applications

GET /applications

GET /applications/{id}

POST /applications

PATCH /applications/{id}

POST /applications/{id}/interactions

Tasks & Dashboard

GET /tasks

PATCH /tasks/{id}

GET /dashboard/summary

Interview Coach

POST /coach/profile/resume

POST /coach/sessions

POST /coach/sessions/{id}/answers

AI Orchestration (internal)

POST /ai/email/parse

POST /ai/jd/parse

POST /ai/coach/generateQuestions

POST /ai/coach/evaluateAnswer

Full OpenAPI/Swagger specs are exposed per service (e.g. /swagger-ui.html on each service port in local dev).

🔧 Development & Testing
Backend
# All tests
mvn test

# Service-specific tests
cd auth-service
mvn test

# With coverage (JaCoCo)
mvn clean test jacoco:report

Frontend
cd frontend

# Unit & integration tests
npm run test

# E2E tests (Playwright/Cypress)
npm run test:e2e

# Lint & format
npm run lint
npm run format

🗺 Roadmap

Phase 1 – Foundation (✅ COMPLETED)

✅ Microservices skeleton (Auth, Email, AI)
✅ PostgreSQL + Flyway migrations
✅ Docker Compose setup
✅ React SPA skeleton with routing, theming, layouts
✅ All frontend pages with mock data
✅ Authentication service fully functional
✅ AI service with Gemini integration

Phase 2 – Email Integration & Core AI (🟡 IN PROGRESS)

🟡 Gmail OAuth + incremental sync (partially implemented)
🟡 AI email parsing & entity creation (AI service ready, integration pending)
🔴 Application pipeline views (UI ready, backend needed)

Phase 3 – Application & Pipeline Management (🔴 NOT STARTED)

🔴 application-service implementation
🔴 Companies, JobOpportunities, Applications CRUD APIs
🔴 Interactions and Timeline APIs
🔴 Interviews management APIs
🔴 Frontend-backend integration for applications

Phase 4 – Tasks & Summaries (🔴 NOT STARTED)

🔴 task-service implementation
🔴 Task engine & reminders
🔴 Daily summary & next-day plan
🔴 Frontend-backend integration for tasks

Phase 5 – JD Analyzer & Interview Coach (🔴 NOT STARTED)

🔴 coach-service implementation
🔴 JD parsing and match scoring APIs
🔴 Interview practice (text) & feedback
🔴 Resume parsing and skill extraction
🔴 Frontend-backend integration for coach features

Phase 6 – Insights & Polish (🔴 NOT STARTED)

🔴 Strengths/weakness dashboard APIs
🔴 Enhanced charts & analytics
🔴 Frontend-backend integration for insights
🔴 Performance optimization

Phase 7 – API Gateway & Production Ready (🔴 NOT STARTED)

🔴 API Gateway implementation
🔴 Service-to-service communication
🔴 API rate limiting and caching
🔴 Production deployment configuration

Future (Architecture-Ready)

Voice interview coaching

Real-time interview listening (with consent)

Browser extension for auto-apply

Android app with call listener

Python AI microservice

Multi-tenant SaaS productization

📄 License

This project is licensed under the MIT License – see the LICENSE
 file for details.

📞 Support

For questions, suggestions, or issues:

Open a GitHub Issue in this repository

(Optional) Email: support@jobassistant.com

Built with ❤️ using Java 21, Spring Boot, React, Tailwind, and AI.