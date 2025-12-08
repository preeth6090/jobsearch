-- V2 (corrected): Seed Data for Testing

-- Insert test user (password: Test@1234; bcrypt hash shown here for reference)
INSERT INTO users (email, password_hash, full_name, phone, curr_role, years_of_experience, preferred_locations, expected_ctc)
VALUES (
    'test@example.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Test User',
    '+91-9876543210',
    'Senior Software Engineer',
    5,
    ARRAY['Bangalore', 'Remote'],
    2500000.00
);

-- Insert user settings for test user (uses subquery to find the user id)
INSERT INTO user_settings (user_id, email_sync_frequency, notification_enabled, daily_summary_time, timezone, ai_model_preference)
VALUES (
    (SELECT id FROM users WHERE email = 'test@example.com'),
    30,
    TRUE,
    '08:00:00',
    'Asia/Kolkata',
    'gemini-1.5-flash'
);

-- Insert sample companies (associate with test user)
INSERT INTO companies (user_id, name, website, industry, size, location, notes)
VALUES
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'Google', 'https://www.google.com', 'Technology', '10000+', 'Mountain View, CA', 'Leading tech company'),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'Microsoft', 'https://www.microsoft.com', 'Technology', '10000+', 'Redmond, WA', 'Software giant'),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'Amazon', 'https://www.amazon.com', 'E-commerce/Cloud', '10000+', 'Seattle, WA', 'E-commerce and AWS'),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'Meta', 'https://www.meta.com', 'Social Media', '10000+', 'Menlo Park, CA', 'Social networking'),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'Netflix', 'https://www.netflix.com', 'Entertainment', '5000-10000', 'Los Gatos, CA', 'Streaming service');

-- Insert sample job opportunities (link to companies by name)
INSERT INTO job_opportunities (user_id, company_id, title, description, location, job_type, ctc_min, ctc_max, skills_required, experience_required, source, match_score)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'Senior Backend Engineer',
      'Build scalable backend systems for Google Search',
      'Bangalore, India',
      'full-time',
      3000000,
      4500000,
      ARRAY['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'Kubernetes'],
      '5-8 years',
      'email',
      85
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM companies WHERE name = 'Microsoft' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'Cloud Solutions Architect',
      'Design and implement cloud solutions on Azure',
      'Hyderabad, India',
      'full-time',
      3500000,
      5000000,
      ARRAY['Azure', 'Cloud Architecture', 'Microservices', 'DevOps'],
      '6-10 years',
      'email',
      78
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM companies WHERE name = 'Amazon' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'Software Development Engineer II',
      'Work on AWS Lambda and serverless architecture',
      'Remote',
      'full-time',
      2800000,
      4000000,
      ARRAY['Java', 'AWS', 'Lambda', 'DynamoDB', 'Microservices'],
      '4-7 years',
      'linkedin',
      82
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM companies WHERE name = 'Meta' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'Full Stack Engineer',
      'Build features for Instagram',
      'Bangalore, India',
      'full-time',
      3200000,
      4800000,
      ARRAY['React', 'Node.js', 'GraphQL', 'PostgreSQL'],
      '5-8 years',
      'email',
      75
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM companies WHERE name = 'Netflix' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'Backend Engineer - Streaming Platform',
      'Optimize video streaming infrastructure',
      'Mumbai, India',
      'full-time',
      2500000,
      3500000,
      ARRAY['Java', 'Spring Boot', 'Kafka', 'Redis', 'Microservices'],
      '4-6 years',
      'email',
      88
    );

-- Insert sample applications (link job_opportunity and company by title/name)
INSERT INTO applications (user_id, job_opportunity_id, company_id, status, applied_date, recruiter_name, recruiter_email, notes)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT jo.id FROM job_opportunities jo JOIN companies c ON jo.company_id = c.id
         WHERE jo.title = 'Senior Backend Engineer' AND c.name = 'Google' AND jo.user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'technical',
      '2025-12-01',
      'Sarah Johnson',
      'sarah.j@google.com',
      'Technical round scheduled for next week'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT jo.id FROM job_opportunities jo JOIN companies c ON jo.company_id = c.id
         WHERE jo.title = 'Cloud Solutions Architect' AND c.name = 'Microsoft' AND jo.user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      (SELECT id FROM companies WHERE name = 'Microsoft' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'screening',
      '2025-12-03',
      'Mike Chen',
      'mike.chen@microsoft.com',
      'HR screening completed'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT jo.id FROM job_opportunities jo JOIN companies c ON jo.company_id = c.id
         WHERE jo.title = 'Software Development Engineer II' AND c.name = 'Amazon' AND jo.user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      (SELECT id FROM companies WHERE name = 'Amazon' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'applied',
      '2025-12-05',
      'Emily Davis',
      'emily.d@amazon.com',
      'Application submitted'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT jo.id FROM job_opportunities jo JOIN companies c ON jo.company_id = c.id
         WHERE jo.title = 'Full Stack Engineer' AND c.name = 'Meta' AND jo.user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      (SELECT id FROM companies WHERE name = 'Meta' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'saved',
      NULL,
      NULL,
      NULL,
      'Interesting opportunity, need to apply'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT jo.id FROM job_opportunities jo JOIN companies c ON jo.company_id = c.id
         WHERE jo.title = 'Backend Engineer - Streaming Platform' AND c.name = 'Netflix' AND jo.user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      (SELECT id FROM companies WHERE name = 'Netflix' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')),
      'offer',
      '2025-11-28',
      'Raj Kumar',
      'raj.k@netflix.com',
      'Offer received - 32 LPA'
    );

-- Insert sample interactions (link to applications by job/company)
INSERT INTO interactions (user_id, application_id, interaction_type, direction, subject, content, occurred_at)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'technical' LIMIT 1),
      'email',
      'inbound',
      'Technical Interview Invitation - Google',
      'Hi, We would like to invite you for a technical interview for the Senior Backend Engineer position.',
      '2025-12-02 10:30:00'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'technical' LIMIT 1),
      'email',
      'outbound',
      'Re: Technical Interview Invitation - Google',
      'Thank you for the opportunity. I am available for the interview.',
      '2025-12-02 14:00:00'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Microsoft' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'screening' LIMIT 1),
      'call',
      'inbound',
      'HR Screening Call',
      'Discussed role expectations, compensation, and notice period.',
      '2025-12-04 11:00:00'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Netflix' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'offer' LIMIT 1),
      'email',
      'inbound',
      'Offer Letter - Netflix',
      'Congratulations! We are pleased to extend an offer for the Backend Engineer position.',
      '2025-12-06 16:00:00'
    );

-- Insert sample interviews
INSERT INTO interviews (user_id, application_id, interview_type, scheduled_at, duration_minutes, mode, meeting_link, interviewer_name, status)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'technical' LIMIT 1),
      'technical',
      '2025-12-10 14:00:00',
      60,
      'video',
      'https://meet.google.com/abc-defg-hij',
      'John Smith',
      'scheduled'
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Microsoft' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'screening' LIMIT 1),
      'screening',
      '2025-12-04 11:00:00',
      30,
      'phone',
      NULL,
      'Mike Chen',
      'completed'
    );

-- Insert sample tasks
INSERT INTO tasks (user_id, application_id, title, description, task_type, priority, due_date, is_completed)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'technical' LIMIT 1),
      'Prepare for Google Technical Interview',
      'Review system design, Java concurrency, and microservices patterns',
      'interview_prep',
      'high',
      '2025-12-09',
      FALSE
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Microsoft' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'screening' LIMIT 1),
      'Send updated resume to Microsoft',
      'Send the latest resume with cloud certifications',
      'resume_request',
      'medium',
      '2025-12-08',
      FALSE
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Amazon' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'applied' LIMIT 1),
      'Follow up with Amazon recruiter',
      'Check application status',
      'follow_up',
      'low',
      '2025-12-12',
      FALSE
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Netflix' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'offer' LIMIT 1),
      'Review Netflix offer letter',
      'Review compensation, benefits, and joining date',
      'other',
      'high',
      '2025-12-09',
      FALSE
    ),
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      (SELECT id FROM applications WHERE company_id = (SELECT id FROM companies WHERE name = 'Google' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com')) AND status = 'technical' LIMIT 1),
      'Send interview confirmation to Google',
      'Confirm availability for the technical round',
      'confirmation',
      'high',
      '2025-12-07',
      TRUE
    );

-- Insert sample resume
INSERT INTO resumes (user_id, file_name, file_path, file_type, parsed_content, skills, experience_years, education, is_primary)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      'resume_2025.pdf',
      '/uploads/resumes/test_user_resume.pdf',
      'pdf',
      'Senior Software Engineer with 5 years of experience in building scalable backend systems...',
      ARRAY['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'Kubernetes', 'AWS'],
      5,
      'B.Tech in Computer Science, IIT Delhi',
      TRUE
    );

-- Insert sample practice session
INSERT INTO practice_sessions (user_id, session_name, topic, difficulty, total_questions, completed_questions, average_score, started_at)
VALUES
    (
      (SELECT id FROM users WHERE email = 'test@example.com'),
      'Java Fundamentals Practice',
      'Java',
      'medium',
      10,
      5,
      78.50,
      '2025-12-05 18:00:00'
    );

-- Insert sample practice questions (link to session by name)
INSERT INTO practice_questions (session_id, question_text, question_type, difficulty)
VALUES
    (
      (SELECT id FROM practice_sessions WHERE session_name = 'Java Fundamentals Practice' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      'Explain the difference between HashMap and ConcurrentHashMap in Java.',
      'technical',
      'medium'
    ),
    (
      (SELECT id FROM practice_sessions WHERE session_name = 'Java Fundamentals Practice' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      'What are the SOLID principles? Explain each with examples.',
      'technical',
      'medium'
    ),
    (
      (SELECT id FROM practice_sessions WHERE session_name = 'Java Fundamentals Practice' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      'How would you design a URL shortener service like bit.ly?',
      'system-design',
      'hard'
    ),
    (
      (SELECT id FROM practice_sessions WHERE session_name = 'Java Fundamentals Practice' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      'Tell me about a time when you had to handle a production outage.',
      'behavioral',
      'medium'
    ),
    (
      (SELECT id FROM practice_sessions WHERE session_name = 'Java Fundamentals Practice' AND user_id = (SELECT id FROM users WHERE email = 'test@example.com') LIMIT 1),
      'Explain how Spring Boot auto-configuration works.',
      'technical',
      'medium'
    );

-- Insert sample practice answers (link to questions by exact question_text)
INSERT INTO practice_answers (question_id, user_answer, ai_feedback, strengths, weaknesses, score, suggestions)
VALUES
    (
      (SELECT id FROM practice_questions WHERE question_text = 'Explain the difference between HashMap and ConcurrentHashMap in Java.' LIMIT 1),
      'HashMap is not thread-safe while ConcurrentHashMap is thread-safe. ConcurrentHashMap uses segment-level locking...',
      'Good understanding of thread safety concepts.',
      'Clear explanation of thread safety differences',
      'Could mention performance implications and use cases',
      75,
      'Add examples of when to use each data structure'
    ),
    (
      (SELECT id FROM practice_questions WHERE question_text = 'What are the SOLID principles? Explain each with examples.' LIMIT 1),
      'SOLID stands for Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion...',
      'Comprehensive answer covering all principles.',
      'All principles explained with good examples',
      'Could provide more real-world scenarios',
      85,
      'Great answer! Consider adding code examples for better clarity'
    );

-- Insert sample user insights
INSERT INTO user_insights (user_id, insight_type, category, description, frequency)
VALUES
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'strength', 'technical', 'Strong understanding of Java fundamentals and concurrency', 3),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'strength', 'technical', 'Good knowledge of microservices architecture', 2),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'weakness', 'system-design', 'Need to improve on scalability and distributed systems concepts', 2),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'weakness', 'behavioral', 'Could provide more structured answers using STAR method', 1),
    ((SELECT id FROM users WHERE email = 'test@example.com'), 'recommendation', 'learning', 'Focus on system design patterns and distributed systems', 1);
