-- Add emails table for Email Service
CREATE TABLE IF NOT EXISTS emails (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email_account_id BIGINT NOT NULL REFERENCES email_accounts(id) ON DELETE CASCADE,
    message_id VARCHAR(255) NOT NULL UNIQUE,
    thread_id VARCHAR(255),
    from_address VARCHAR(255) NOT NULL,
    from_name VARCHAR(255),
    subject VARCHAR(1000) NOT NULL,
    body TEXT,
    received_at TIMESTAMP NOT NULL,
    is_job_related BOOLEAN DEFAULT FALSE,
    category VARCHAR(50),
    classification_confidence DOUBLE PRECISION,
    extracted_data JSONB,
    is_processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create indexes for emails table
CREATE INDEX idx_emails_user_id ON emails(user_id);
CREATE INDEX idx_emails_account_id ON emails(email_account_id);
CREATE INDEX idx_emails_message_id ON emails(message_id);
CREATE INDEX idx_emails_received_at ON emails(user_id, received_at DESC);
CREATE INDEX idx_emails_category ON emails(user_id, category);
CREATE INDEX idx_emails_job_related ON emails(user_id, is_job_related);
CREATE INDEX idx_emails_processed ON emails(user_id, is_processed);

-- Add comment
COMMENT ON TABLE emails IS 'Stores fetched and classified emails from connected accounts';
