-- V5__create_coach_tables.sql
-- Migration for Interview Coach Service tables

-- Create resumes table
CREATE TABLE IF NOT EXISTS resumes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(10) NOT NULL,
    parsed_content TEXT,
    skills TEXT,
    experience_years INT,
    education TEXT,
    projects TEXT,
    certifications TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_resume_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create practice_sessions table
CREATE TABLE IF NOT EXISTS practice_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    session_name VARCHAR(255) NOT NULL,
    topic VARCHAR(100),
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    total_questions INT DEFAULT 0,
    answered_questions INT DEFAULT 0,
    average_score DECIMAL(4,2) DEFAULT 0.0,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create practice_questions table
CREATE TABLE IF NOT EXISTS practice_questions (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    user_answer TEXT,
    evaluation TEXT,
    suggested_answer TEXT,
    score DECIMAL(4,2) CHECK (score >= 0 AND score <= 10),
    strengths TEXT,
    weaknesses TEXT,
    asked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    answered_at TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_question_session FOREIGN KEY (session_id) REFERENCES practice_sessions(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_resumes_is_primary ON resumes(user_id, is_primary) WHERE is_primary = TRUE;

CREATE INDEX idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_started_at ON practice_sessions(started_at DESC);
CREATE INDEX idx_practice_sessions_completed_at ON practice_sessions(completed_at DESC) WHERE completed_at IS NOT NULL;

CREATE INDEX idx_practice_questions_session_id ON practice_questions(session_id);
CREATE INDEX idx_practice_questions_asked_at ON practice_questions(asked_at DESC);

-- Add comments
COMMENT ON TABLE resumes IS 'Stores uploaded resumes and parsed data for users';
COMMENT ON TABLE practice_sessions IS 'Stores interview practice sessions';
COMMENT ON TABLE practice_questions IS 'Stores questions and answers for practice sessions';
