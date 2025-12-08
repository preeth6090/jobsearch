# Database Schema Documentation

**Database:** PostgreSQL 15  
**Schema Version:** V2  
**Last Updated:** 2025-12-08  
**Total Tables:** 14

---

## Entity Relationship Diagram

```
┌─────────────┐
│    users    │
└──────┬──────┘
       │
       ├──────────────────────────────────────────────┐
       │                                              │
       ▼                                              ▼
┌─────────────────┐                          ┌──────────────┐
│ email_accounts  │                          │ companies    │
└─────────────────┘                          └──────┬───────┘
                                                    │
                                                    ▼
                                            ┌──────────────────┐
                                            │ job_opportunities│
                                            └──────┬───────────┘
                                                   │
       ┌───────────────────────────────────────────┼──────────┐
       │                                           │          │
       ▼                                           ▼          ▼
┌─────────────┐                            ┌──────────────┐  │
│applications │◄───────────────────────────│ interactions │  │
└──────┬──────┘                            └──────────────┘  │
       │                                                      │
       ├──────────────┬──────────────┐                       │
       ▼              ▼              ▼                       │
┌─────────────┐ ┌──────────┐ ┌────────────┐                │
│ interviews  │ │  tasks   │ │ resumes    │◄───────────────┘
└─────────────┘ └──────────┘ └────────────┘
                                    │
                                    ▼
                            ┌──────────────────┐
                            │practice_sessions │
                            └────────┬─────────┘
                                     │
                            ┌────────┴─────────┐
                            ▼                  ▼
                    ┌──────────────────┐ ┌─────────────────┐
                    │practice_questions│ │ user_insights   │
                    └────────┬─────────┘ └─────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │practice_answers │
                    └─────────────────┘
```

---

## Table Definitions

### 1. users
**Purpose:** Store user account information and profile data

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | User ID |
| email | VARCHAR(255) | UNIQUE, NOT NULL | User email (login) |
| password_hash | VARCHAR(255) | NOT NULL | BCrypt hashed password |
| full_name | VARCHAR(255) | | Full name |
| phone | VARCHAR(50) | | Phone number |
| curr_role | VARCHAR(255) | | Current job role |
| years_of_experience | INT | | Years of experience |
| preferred_locations | TEXT[] | | Array of preferred locations |
| expected_ctc | DECIMAL(12,2) | | Expected salary |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Indexes:**
- `idx_users_email` on email

---

### 2. email_accounts
**Purpose:** Store connected email accounts (Gmail OAuth)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Account ID |
| user_id | BIGINT | FK → users(id), NOT NULL | Owner user |
| provider | VARCHAR(50) | NOT NULL | Email provider (gmail, linkedin) |
| email_address | VARCHAR(255) | NOT NULL | Email address |
| access_token | TEXT | | OAuth access token (encrypted) |
| refresh_token | TEXT | | OAuth refresh token (encrypted) |
| token_expiry | TIMESTAMP | | Token expiration time |
| is_active | BOOLEAN | DEFAULT TRUE | Account active status |
| last_sync_at | TIMESTAMP | | Last email sync time |
| created_at | TIMESTAMP | DEFAULT NOW() | Connection time |

**Indexes:**
- `idx_email_accounts_user_id` on user_id
- `idx_email_accounts_active` on (user_id, is_active)

**Constraints:**
- UNIQUE(user_id, email_address)

---

### 3. companies
**Purpose:** Store company information

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Company ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User who added company |
| name | VARCHAR(255) | NOT NULL | Company name |
| website | VARCHAR(500) | | Company website |
| industry | VARCHAR(255) | | Industry sector |
| size | VARCHAR(50) | | Company size |
| location | VARCHAR(255) | | Headquarters location |
| logo_url | VARCHAR(500) | | Company logo URL |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Indexes:**
- `idx_companies_user_id` on user_id
- `idx_companies_name` on (user_id, name)

---

### 4. job_opportunities
**Purpose:** Store job listings and opportunities

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Job ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User |
| company_id | BIGINT | FK → companies(id) | Associated company |
| title | VARCHAR(255) | NOT NULL | Job title |
| description | TEXT | | Job description |
| location | VARCHAR(255) | | Job location |
| job_type | VARCHAR(50) | | full-time, contract, remote |
| ctc_min | DECIMAL(12,2) | | Minimum salary |
| ctc_max | DECIMAL(12,2) | | Maximum salary |
| skills_required | TEXT[] | | Required skills array |
| experience_required | VARCHAR(50) | | Experience requirement |
| jd_url | VARCHAR(500) | | Job description URL |
| match_score | INT | CHECK (0-100) | AI match score |
| source | VARCHAR(100) | | email, linkedin, manual |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Indexes:**
- `idx_job_opportunities_user_id` on user_id
- `idx_job_opportunities_company_id` on company_id
- `idx_job_opportunities_match_score` on (user_id, match_score DESC)

---

### 5. applications
**Purpose:** Track job applications through pipeline

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Application ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User |
| job_opportunity_id | BIGINT | FK → job_opportunities(id) | Associated job |
| company_id | BIGINT | FK → companies(id) | Company |
| status | VARCHAR(50) | NOT NULL, DEFAULT 'saved' | Pipeline status |
| applied_date | DATE | | Application date |
| recruiter_name | VARCHAR(255) | | Recruiter name |
| recruiter_email | VARCHAR(255) | | Recruiter email |
| recruiter_phone | VARCHAR(50) | | Recruiter phone |
| notes | TEXT | | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Valid Status Values:**
- saved
- applied
- screening
- technical
- managerial
- hr
- offer
- rejected

**Indexes:**
- `idx_applications_user_id` on user_id
- `idx_applications_status` on (user_id, status)
- `idx_applications_job_id` on job_opportunity_id
- `idx_applications_updated` on (user_id, updated_at DESC)

---

### 6. interactions
**Purpose:** Track all interactions (emails, calls, meetings)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Interaction ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User |
| application_id | BIGINT | FK → applications(id) | Related application |
| interaction_type | VARCHAR(50) | NOT NULL | email, call, meeting, note |
| direction | VARCHAR(20) | | inbound, outbound |
| subject | VARCHAR(500) | | Interaction subject |
| content | TEXT | | Interaction content |
| email_message_id | VARCHAR(255) | | Gmail message ID |
| occurred_at | TIMESTAMP | NOT NULL | When it occurred |
| created_at | TIMESTAMP | DEFAULT NOW() | Record creation time |

**Indexes:**
- `idx_interactions_user_id` on user_id
- `idx_interactions_application_id` on application_id
- `idx_interactions_occurred_at` on (user_id, occurred_at DESC)
- `idx_interactions_email_message_id` on email_message_id

---

### 7. interviews
**Purpose:** Schedule and track interviews

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Interview ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User |
| application_id | BIGINT | FK → applications(id) | Related application |
| interview_type | VARCHAR(50) | | screening, technical, managerial, hr |
| scheduled_at | TIMESTAMP | | Interview date/time |
| duration_minutes | INT | | Duration in minutes |
| mode | VARCHAR(50) | | phone, video, in-person |
| meeting_link | VARCHAR(500) | | Video call link |
| interviewer_name | VARCHAR(255) | | Interviewer name |
| interviewer_email | VARCHAR(255) | | Interviewer email |
| status | VARCHAR(50) | DEFAULT 'scheduled' | scheduled, completed, cancelled |
| feedback | TEXT | | Interview feedback |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Indexes:**
- `idx_interviews_user_id` on user_id
- `idx_interviews_application_id` on application_id
- `idx_interviews_scheduled_at` on (user_id, scheduled_at)
- `idx_interviews_status` on (user_id, status)

---

### 8. tasks
**Purpose:** Manage tasks and reminders

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | BIGSERIAL | PRIMARY KEY | Task ID |
| user_id | BIGINT | FK → users(id), NOT NULL | User |
| application_id | BIGINT | FK → applications(id) | Related application |
| title | VARCHAR(255) | NOT NULL | Task title |
| description | TEXT | | Task description |
| task_type | VARCHAR(50) | | resume_request, follow_up, interview_prep, confirmation |
| priority | VARCHAR(20) | DEFAULT 'medium' | low, medium, high |
| due_date | DATE | | Due date |
| is_completed | BOOLEAN | DEFAULT FALSE | Completion status |
| completed_at | TIMESTAMP | | Completion time |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | AUTO-UPDATE | Last update time |

**Indexes:**
- `idx_tasks_user_id` on user_id
- `idx_tasks_application_id` on application_id
- `idx_tasks_due_date` on (user_id, due_date, is_completed)
- `idx_tasks_priority` on (user_id, priority, is_completed)
- `idx_tasks_completed` on (user_id, is_completed)

---

### 9-14. Additional Tables
(Resumes, Practice Sessions, Practice Questions, Practice Answers, User Insights, User Settings)

See migration file for complete definitions.

---

## Data Integrity

### Foreign Key Constraints
- All user-scoped tables have FK to users(id) with ON DELETE CASCADE
- Application-related tables have FK to applications(id)
- Soft deletes not implemented (hard deletes with cascade)

### Check Constraints
- Status fields limited to valid enum values
- Score fields constrained to 0-100 range
- Numeric fields have appropriate ranges

### Triggers
- `update_updated_at_column()` trigger on all tables with updated_at
- Automatically updates timestamp on row modification

---

## Multi-Tenancy Implementation

### Row-Level Security
- Every table includes `user_id` column
- All queries filtered by current user's ID
- Enforced at service layer (not database level)

### Data Isolation
- Users can only access their own data
- No cross-user data leakage
- Indexes optimized for user_id queries

---

## Migration Strategy

### Flyway Migrations
- **V1__initial_schema.sql** - All table definitions
- **V2__seed_data.sql** - Test data

### Rollback Strategy
- Flyway baseline for existing databases
- Version-controlled migrations
- No down migrations (forward-only)

---

## Performance Optimization

### Indexing Strategy
1. **Primary Keys** - All tables have BIGSERIAL primary key
2. **Foreign Keys** - Indexed for join performance
3. **User Scoping** - user_id indexed on all tables
4. **Frequently Queried** - status, dates, email_message_id
5. **Composite Indexes** - (user_id, status), (user_id, due_date)

### Query Optimization
- Use prepared statements
- Batch inserts for bulk operations
- Pagination for large result sets
- Connection pooling (HikariCP)

---

## Backup & Recovery

### Backup Schedule
- Daily full backups
- Transaction log backups every hour
- Retention: 30 days

### Recovery Procedures
1. Point-in-time recovery available
2. Restore from latest backup
3. Replay transaction logs
4. Verify data integrity

---

**Document Maintained By:** Database Team  
**Schema Version:** V2  
**Next Review:** After Phase 2 completion
