-- V1: Initial Schema for Job Search AI Assistant
-- Multi-tenant architecture with user_id scoping

-- Users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(50),
    curr_role VARCHAR(255),
    years_of_experience INT,
    preferred_locations TEXT[],
    expected_ctc DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- Email accounts table
CREATE TABLE email_accounts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    email_address VARCHAR(255) NOT NULL,
    access_token TEXT,
    refresh_token TEXT,
    token_expiry TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    last_sync_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, email_address)
);

CREATE INDEX idx_email_accounts_user_id ON email_accounts(user_id);
CREATE INDEX idx_email_accounts_active ON email_accounts(user_id, is_active);

-- Companies table
CREATE TABLE companies (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    website VARCHAR(500),
    industry VARCHAR(255),
    size VARCHAR(50),
    location VARCHAR(255),
    logo_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_companies_user_id ON companies(user_id);
CREATE INDEX idx_companies_name ON companies(user_id, name);

-- Job opportunities table
CREATE TABLE job_opportunities (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255),
    job_type VARCHAR(50),
    ctc_min DECIMAL(12,2),
    ctc_max DECIMAL(12,2),
    skills_required TEXT[],
    experience_required VARCHAR(50),
    jd_url VARCHAR(500),
    match_score INT CHECK (match_score >= 0 AND match_score <= 100),
    source VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_job_opportunities_user_id ON job_opportunities(user_id);
CREATE INDEX idx_job_opportunities_company_id ON job_opportunities(company_id);
CREATE INDEX idx_job_opportunities_match_score ON job_opportunities(user_id, match_score DESC);

-- Applications table
CREATE TABLE applications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_opportunity_id BIGINT REFERENCES job_opportunities(id) ON DELETE CASCADE,
    company_id BIGINT REFERENCES companies(id) ON DELETE SET NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'saved',
    applied_date DATE,
    recruiter_name VARCHAR(255),
    recruiter_email VARCHAR(255),
    recruiter_phone VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (status IS NULL OR status IN ('saved', 'applied', 'screening', 'technical', 'managerial', 'hr', 'offer', 'rejected'))
);

CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(user_id, status);
CREATE INDEX idx_applications_job_id ON applications(job_opportunity_id);
CREATE INDEX idx_applications_updated ON applications(user_id, updated_at DESC);

-- Interactions table
CREATE TABLE interactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id BIGINT REFERENCES applications(id) ON DELETE CASCADE,
    interaction_type VARCHAR(50) NOT NULL,
    direction VARCHAR(20),
    subject VARCHAR(500),
    content TEXT,
    email_message_id VARCHAR(255),
    occurred_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (interaction_type IN ('email', 'call', 'meeting', 'note')),
    CHECK (direction IS NULL OR direction IN ('inbound', 'outbound'))
);

CREATE INDEX idx_interactions_user_id ON interactions(user_id);
CREATE INDEX idx_interactions_application_id ON interactions(application_id);
CREATE INDEX idx_interactions_occurred_at ON interactions(user_id, occurred_at DESC);
CREATE INDEX idx_interactions_email_message_id ON interactions(email_message_id);

-- Interviews table
CREATE TABLE interviews (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id BIGINT REFERENCES applications(id) ON DELETE CASCADE,
    interview_type VARCHAR(50),
    scheduled_at TIMESTAMP,
    duration_minutes INT,
    mode VARCHAR(50),
    meeting_link VARCHAR(500),
    interviewer_name VARCHAR(255),
    interviewer_email VARCHAR(255),
    status VARCHAR(50) DEFAULT 'scheduled',
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (interview_type IS NULL OR interview_type IN ('screening', 'technical', 'managerial', 'hr', 'other')),
    CHECK (mode IS NULL OR mode IN ('phone', 'video', 'in-person')),
    CHECK (status IS NULL OR status IN ('scheduled', 'completed', 'cancelled'))
);

CREATE INDEX idx_interviews_user_id ON interviews(user_id);
CREATE INDEX idx_interviews_application_id ON interviews(application_id);
CREATE INDEX idx_interviews_scheduled_at ON interviews(user_id, scheduled_at);
CREATE INDEX idx_interviews_status ON interviews(user_id, status);

-- Tasks table
CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id BIGINT REFERENCES applications(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    task_type VARCHAR(50),
    priority VARCHAR(20) DEFAULT 'medium',
    due_date DATE,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (task_type IS NULL OR task_type IN ('resume_request', 'follow_up', 'interview_prep', 'confirmation', 'other')),
    CHECK (priority IS NULL OR priority IN ('low', 'medium', 'high'))
);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_application_id ON tasks(application_id);
CREATE INDEX idx_tasks_due_date ON tasks(user_id, due_date, is_completed);
CREATE INDEX idx_tasks_priority ON tasks(user_id, priority, is_completed);
CREATE INDEX idx_tasks_completed ON tasks(user_id, is_completed);

-- Resumes table
CREATE TABLE resumes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name VARCHAR(255),
    file_path VARCHAR(500),
    file_type VARCHAR(50),
    parsed_content TEXT,
    skills TEXT[],
    experience_years INT,
    education TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (file_type IS NULL OR file_type IN ('pdf', 'docx', 'doc'))
);

CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_resumes_primary ON resumes(user_id, is_primary);

-- Practice sessions table
CREATE TABLE practice_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_name VARCHAR(255),
    topic VARCHAR(255),
    difficulty VARCHAR(20),
    total_questions INT DEFAULT 0,
    completed_questions INT DEFAULT 0,
    average_score DECIMAL(5,2),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    CHECK (difficulty IS NULL OR difficulty IN ('easy', 'medium', 'hard'))
);

CREATE INDEX idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_started_at ON practice_sessions(user_id, started_at DESC);

-- Practice questions table
CREATE TABLE practice_questions (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT REFERENCES practice_sessions(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50),
    difficulty VARCHAR(20),
    expected_answer TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (question_type IS NULL OR question_type IN ('technical', 'behavioral', 'system-design', 'coding')),
    CHECK (difficulty IS NULL OR difficulty IN ('easy', 'medium', 'hard'))
);

CREATE INDEX idx_practice_questions_session_id ON practice_questions(session_id);

-- Practice answers table
CREATE TABLE practice_answers (
    id BIGSERIAL PRIMARY KEY,
    question_id BIGINT REFERENCES practice_questions(id) ON DELETE CASCADE,
    user_answer TEXT NOT NULL,
    ai_feedback TEXT,
    strengths TEXT,
    weaknesses TEXT,
    score INT CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
    suggestions TEXT,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_practice_answers_question_id ON practice_answers(question_id);

-- User insights table
CREATE TABLE user_insights (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    insight_type VARCHAR(50),
    category VARCHAR(100),
    description TEXT,
    frequency INT DEFAULT 1,
    last_identified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (insight_type IS NULL OR insight_type IN ('strength', 'weakness', 'recommendation'))
);

CREATE INDEX idx_user_insights_user_id ON user_insights(user_id);
CREATE INDEX idx_user_insights_type ON user_insights(user_id, insight_type);

-- User settings table
CREATE TABLE user_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_sync_frequency INT DEFAULT 30,
    notification_enabled BOOLEAN DEFAULT TRUE,
    daily_summary_time TIME DEFAULT '08:00:00',
    timezone VARCHAR(50) DEFAULT 'UTC',
    ai_model_preference VARCHAR(50) DEFAULT 'gemini-2.5-flash',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_settings_user_id ON user_settings(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_job_opportunities_updated_at BEFORE UPDATE ON job_opportunities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_interviews_updated_at BEFORE UPDATE ON interviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
