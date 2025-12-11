-- Create resumes table
CREATE TABLE IF NOT EXISTS resumes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    parsed_content TEXT,
    skills TEXT,
    experience_years INTEGER,
    education TEXT,
    projects TEXT,
    certifications TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_resumes_is_primary ON resumes(user_id, is_primary);

-- Create practice_sessions table
CREATE TABLE IF NOT EXISTS practice_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    session_name VARCHAR(255),
    topic VARCHAR(255),
    difficulty VARCHAR(20) CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    total_questions INTEGER DEFAULT 0,
    answered_questions INTEGER DEFAULT 0,
    average_score DECIMAL(3, 2) DEFAULT 0.0,
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_practice_sessions_user_id ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_completed ON practice_sessions(user_id, completed_at);

-- Create practice_questions table
CREATE TABLE IF NOT EXISTS practice_questions (
    id BIGSERIAL PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    difficulty VARCHAR(20) CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
    user_answer TEXT,
    evaluation TEXT,
    suggested_answer TEXT,
    score DECIMAL(3, 1),
    strengths TEXT,
    weaknesses TEXT,
    asked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    answered_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_practice_questions_session_id ON practice_questions(session_id);
CREATE INDEX idx_practice_questions_answered ON practice_questions(session_id, answered_at);

-- Create skill_analysis table for storing periodic skill analysis results
CREATE TABLE IF NOT EXISTS skill_analysis (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    analysis_type VARCHAR(50) NOT NULL,
    strengths TEXT,
    weaknesses TEXT,
    recommendations TEXT,
    total_sessions_analyzed INTEGER,
    average_score DECIMAL(3, 2),
    top_skills TEXT,
    weak_areas TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_skill_analysis_user_id ON skill_analysis(user_id);
CREATE INDEX idx_skill_analysis_created ON skill_analysis(user_id, created_at DESC);
