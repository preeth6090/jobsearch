-- Seed Mock Email Accounts for Users 1 to 6
INSERT INTO email_accounts (user_id, provider, email_address, access_token, refresh_token, token_expiry, is_active, last_sync_at)
SELECT id, 'gmail', 'mock.user.' || id || '@gmail.com', 'mock_at_' || id, 'mock_rt_' || id, NOW() + INTERVAL '1 hour', true, NOW()
FROM users
WHERE id IN (1, 2, 3, 4, 5, 6)
ON CONFLICT (user_id, email_address) DO NOTHING;

-- Seed Mock Emails for each Account
-- We use a CROSS JOIN or just explicit inserts. Let's use a loop structure via SELECT.

INSERT INTO emails (user_id, email_account_id, message_id, thread_id, from_address, from_name, subject, body, received_at, is_job_related, category, is_processed)
SELECT 
    ea.user_id, 
    ea.id, 
    'msg_' || ea.user_id || '_001', 
    'thread_' || ea.user_id || '_001', 
    'recruiter@techcorp.com', 
    'Tech Recruiter', 
    'Interview Invitation - Developer', 
    'Hello User ' || ea.user_id, 
    NOW() - INTERVAL '2 hours', 
    true, 
    'INTERVIEW', 
    true
FROM email_accounts ea
WHERE ea.user_id IN (1, 2, 3, 4, 5, 6)
ON CONFLICT (message_id) DO NOTHING;

INSERT INTO emails (user_id, email_account_id, message_id, thread_id, from_address, from_name, subject, body, received_at, is_job_related, category, is_processed)
SELECT 
    ea.user_id, 
    ea.id, 
    'msg_' || ea.user_id || '_002', 
    'thread_' || ea.user_id || '_002', 
    'jobs@linkedin.com', 
    'LinkedIn', 
    'New Jobs', 
    'Check out jobs', 
    NOW() - INTERVAL '1 day', 
    true, 
    'JOB_ALERT', 
    true
FROM email_accounts ea
WHERE ea.user_id IN (1, 2, 3, 4, 5, 6)
ON CONFLICT (message_id) DO NOTHING;
