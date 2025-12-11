-- Test Data for Dashboard (User ID: 19)
-- Creates companies, jobs, applications, interviews, and tasks

-- First, create some companies
INSERT INTO companies (user_id, name, website, industry, size, location, notes) VALUES
(19, 'Tech Corp Inc', 'https://techcorp.example.com', 'Technology', '500-1000', 'San Francisco, CA', 'Leading tech company'),
(19, 'Innovative Solutions Ltd', 'https://innosol.example.com', 'Software', '100-500', 'New York, NY', 'Startup focusing on AI'),
(19, 'Global Systems AG', 'https://globalsys.example.com', 'Enterprise Software', '1000+', 'Austin, TX', 'Enterprise solutions provider'),
(19, 'Data Analytics Pro', 'https://datapro.example.com', 'Data Science', '50-100', 'Seattle, WA', 'Data analytics firm'),
(19, 'Cloud Services Inc', 'https://cloudservices.example.com', 'Cloud Computing', '500-1000', 'Boston, MA', 'Cloud infrastructure');

-- Create job opportunities
INSERT INTO job_opportunities (user_id, company_id, title, description, location, ctc_min, ctc_max, job_type, experience_required, skills_required, source, jd_url) VALUES
(19, (SELECT id FROM companies WHERE name = 'Tech Corp Inc' AND user_id = 19), 'Senior Backend Developer', 'Looking for experienced backend developer with Java/Spring Boot expertise', 'San Francisco, CA', 120000, 180000, 'full-time', 'senior', ARRAY['Java', 'Spring Boot', 'PostgreSQL', 'Docker'], 'LinkedIn', 'https://techcorp.example.com/jobs/1'),
(19, (SELECT id FROM companies WHERE name = 'Innovative Solutions Ltd' AND user_id = 19), 'Full Stack Engineer', 'Full stack role working with React and Node.js', 'New York, NY', 100000, 150000, 'full-time', 'mid', ARRAY['React', 'Node.js', 'TypeScript', 'MongoDB'], 'Company Website', 'https://innosol.example.com/careers/123'),
(19, (SELECT id FROM companies WHERE name = 'Global Systems AG' AND user_id = 19), 'DevOps Engineer', 'DevOps position focusing on CI/CD and cloud infrastructure', 'Austin, TX', 110000, 160000, 'full-time', 'senior', ARRAY['AWS', 'Kubernetes', 'Terraform', 'Jenkins'], 'Indeed', 'https://globalsys.example.com/jobs/devops'),
(19, (SELECT id FROM companies WHERE name = 'Data Analytics Pro' AND user_id = 19), 'Data Engineer', 'Building data pipelines and analytics platforms', 'Seattle, WA', 115000, 165000, 'full-time', 'mid', ARRAY['Python', 'Spark', 'SQL', 'Airflow'], 'LinkedIn', 'https://datapro.example.com/jobs/de-001'),
(19, (SELECT id FROM companies WHERE name = 'Cloud Services Inc' AND user_id = 19), 'Software Architect', 'Lead architecture design for cloud-native applications', 'Boston, MA', 150000, 200000, 'full-time', 'senior', ARRAY['Microservices', 'Java', 'Cloud Architecture', 'System Design'], 'Company Website', 'https://cloudservices.example.com/jobs/architect');

-- Create applications with different statuses
INSERT INTO applications (user_id, job_opportunity_id, company_id, status, applied_date, notes) VALUES
-- Applied status
(19, (SELECT id FROM job_opportunities WHERE title = 'Senior Backend Developer' AND user_id = 19 LIMIT 1), (SELECT id FROM companies WHERE name = 'Tech Corp Inc' AND user_id = 19 LIMIT 1), 'applied', CURRENT_DATE - INTERVAL '15 days', 'Applied via LinkedIn, strong match'),
(19, (SELECT id FROM job_opportunities WHERE title = 'Full Stack Engineer' AND user_id = 19 LIMIT 1), (SELECT id FROM companies WHERE name = 'Innovative Solutions Ltd' AND user_id = 19 LIMIT 1), 'applied', CURRENT_DATE - INTERVAL '12 days', 'Referral from John Doe'),

-- Screening stage
(19, (SELECT id FROM job_opportunities WHERE title = 'DevOps Engineer' AND user_id = 19 LIMIT 1), (SELECT id FROM companies WHERE name = 'Global Systems AG' AND user_id = 19 LIMIT 1), 'screening', CURRENT_DATE - INTERVAL '8 days', 'Phone screen scheduled'),

-- Technical interview stage
(19, (SELECT id FROM job_opportunities WHERE title = 'Data Engineer' AND user_id = 19 LIMIT 1), (SELECT id FROM companies WHERE name = 'Data Analytics Pro' AND user_id = 19 LIMIT 1), 'technical', CURRENT_DATE - INTERVAL '5 days', 'Passed phone screen, technical round next week'),

-- Offer stage
(19, (SELECT id FROM job_opportunities WHERE title = 'Software Architect' AND user_id = 19 LIMIT 1), (SELECT id FROM companies WHERE name = 'Cloud Services Inc' AND user_id = 19 LIMIT 1), 'offer', CURRENT_DATE - INTERVAL '2 days', 'Received offer! Negotiating terms');

-- Create interviews
INSERT INTO interviews (user_id, application_id, interview_type, scheduled_at, duration_minutes, mode, status, feedback) VALUES
-- Past interview
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'screening' LIMIT 1), 'screening', CURRENT_DATE - INTERVAL '3 days' + TIME '10:00:00', 30, 'phone', 'completed', 'Good conversation, moving to technical round'),

-- Upcoming interviews
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'technical' LIMIT 1), 'technical', CURRENT_DATE + INTERVAL '2 days' + TIME '14:00:00', 90, 'video', 'scheduled', NULL),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'technical' LIMIT 1), 'technical', CURRENT_DATE + INTERVAL '5 days' + TIME '11:00:00', 60, 'video', 'scheduled', NULL),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'offer' LIMIT 1), 'hr', CURRENT_DATE + INTERVAL '7 days' + TIME '15:30:00', 45, 'video', 'scheduled', NULL);

-- Create tasks (valid task_type values: resume_request, follow_up, interview_prep, confirmation, other)
INSERT INTO tasks (user_id, application_id, title, description, task_type, priority, due_date, is_completed) VALUES
-- Due today
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'applied' LIMIT 1), 'Follow up on application', 'Send follow-up email to recruiter', 'follow_up', 'high', CURRENT_DATE, false),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'screening' LIMIT 1), 'Prepare for technical interview', 'Review data structures and algorithms', 'interview_prep', 'high', CURRENT_DATE, false),

-- Upcoming tasks
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'technical' LIMIT 1), 'Research company', 'Deep dive into Data Analytics Pro products', 'other', 'medium', CURRENT_DATE + INTERVAL '1 day', false),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'technical' LIMIT 1), 'Prepare system design', 'Practice system design questions', 'interview_prep', 'high', CURRENT_DATE + INTERVAL '1 day', false),
(19, NULL, 'Update resume', 'Add recent projects to resume', 'resume_request', 'medium', CURRENT_DATE + INTERVAL '3 days', false),

-- Completed tasks
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'offer' LIMIT 1), 'Research salary ranges', 'Check market rates for Software Architect', 'other', 'high', CURRENT_DATE - INTERVAL '3 days', true),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'screening' LIMIT 1), 'Prepare for phone screen', 'Review common behavioral questions', 'interview_prep', 'medium', CURRENT_DATE - INTERVAL '5 days', true);

-- Create some interactions (schema: interaction_type, direction, subject, content, occurred_at)
INSERT INTO interactions (user_id, application_id, interaction_type, direction, subject, content, occurred_at) VALUES
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'applied' LIMIT 1), 'email', 'outbound', 'Application for Senior Backend Developer', 'Initial application submitted via LinkedIn', CURRENT_DATE - INTERVAL '15 days' + TIME '09:00:00'),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'screening' LIMIT 1), 'call', 'inbound', 'Phone Screen Invitation', 'Recruiter called to schedule phone screen', CURRENT_DATE - INTERVAL '8 days' + TIME '14:30:00'),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'technical' LIMIT 1), 'email', 'inbound', 'Technical Interview Schedule', 'Tech lead sent interview details', CURRENT_DATE - INTERVAL '5 days' + TIME '10:15:00'),
(19, (SELECT id FROM applications WHERE user_id = 19 AND status = 'offer' LIMIT 1), 'call', 'inbound', 'Offer Discussion', 'VP Engineering extended offer and discussed compensation', CURRENT_DATE - INTERVAL '2 days' + TIME '16:00:00');

-- Verify the data
SELECT 'Companies created:' as info, COUNT(*) as count FROM companies WHERE user_id = 19
UNION ALL
SELECT 'Jobs created:', COUNT(*) FROM job_opportunities WHERE user_id = 19
UNION ALL
SELECT 'Applications created:', COUNT(*) FROM applications WHERE user_id = 19
UNION ALL
SELECT 'Interviews created:', COUNT(*) FROM interviews WHERE user_id = 19
UNION ALL
SELECT 'Tasks created:', COUNT(*) FROM tasks WHERE user_id = 19
UNION ALL
SELECT 'Interactions created:', COUNT(*) FROM interactions WHERE user_id = 19;
