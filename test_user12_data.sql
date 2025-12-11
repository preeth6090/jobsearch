-- Test Data for User ID 12 (shalinivashist0195@gmail.com)
-- This script populates dashboard data for the logged-in user

-- Create companies
INSERT INTO companies (user_id, name, website, industry, size, location, notes) VALUES
(12, 'Tech Corp Inc', 'https://techcorp.com', 'Technology', '1000-5000', 'Bangalore, India', 'Leading tech company in enterprise solutions'),
(12, 'Innovative Solutions Ltd', 'https://innovativesolutions.com', 'Software Development', '500-1000', 'Hyderabad, India', 'Specializes in AI and ML solutions'),
(12, 'Global Systems AG', 'https://globalsystems.com', 'IT Services', '5000+', 'Pune, India', 'Multinational IT services provider'),
(12, 'Data Analytics Pro', 'https://dataanalytics.com', 'Data Science', '100-500', 'Bangalore, India', 'Data-driven insights company'),
(12, 'Cloud Services Inc', 'https://cloudservices.com', 'Cloud Computing', '1000-5000', 'Noida, India', 'Cloud infrastructure and services');

-- Create job opportunities
INSERT INTO job_opportunities (user_id, company_id, title, description, ctc_min, ctc_max, location, experience_required, skills_required, jd_url) VALUES
(12, (SELECT id FROM companies WHERE name = 'Tech Corp Inc' AND user_id = 12 LIMIT 1), 'Senior Backend Developer', 'Develop and maintain backend services using Java Spring Boot', 1500000, 2000000, 'Bangalore', 5, ARRAY['Java', 'Spring Boot', 'PostgreSQL', 'Microservices'], 'https://techcorp.com/careers/backend-dev'),
(12, (SELECT id FROM companies WHERE name = 'Innovative Solutions Ltd' AND user_id = 12 LIMIT 1), 'Full Stack Engineer', 'Build end-to-end web applications with React and Node.js', 1800000, 2500000, 'Hyderabad', 4, ARRAY['React', 'Node.js', 'TypeScript', 'MongoDB'], 'https://innovativesolutions.com/jobs/fullstack'),
(12, (SELECT id FROM companies WHERE name = 'Global Systems AG' AND user_id = 12 LIMIT 1), 'DevOps Engineer', 'Manage CI/CD pipelines and cloud infrastructure', 1600000, 2200000, 'Pune', 5, ARRAY['Docker', 'Kubernetes', 'AWS', 'Jenkins'], 'https://globalsystems.com/careers/devops'),
(12, (SELECT id FROM companies WHERE name = 'Data Analytics Pro' AND user_id = 12 LIMIT 1), 'Data Engineer', 'Build and optimize data pipelines for analytics', 1700000, 2300000, 'Bangalore', 4, ARRAY['Python', 'Spark', 'Airflow', 'SQL'], 'https://dataanalytics.com/jobs/data-engineer'),
(12, (SELECT id FROM companies WHERE name = 'Cloud Services Inc' AND user_id = 12 LIMIT 1), 'Software Architect', 'Design scalable cloud-native architectures', 2500000, 3500000, 'Noida', 8, ARRAY['System Design', 'AWS', 'Microservices', 'Java'], 'https://cloudservices.com/careers/architect');

-- Create applications with different statuses
INSERT INTO applications (user_id, job_opportunity_id, company_id, status, applied_date, notes) VALUES
-- Applied status
(12, (SELECT id FROM job_opportunities WHERE title = 'Senior Backend Developer' AND user_id = 12 LIMIT 1), (SELECT id FROM companies WHERE name = 'Tech Corp Inc' AND user_id = 12 LIMIT 1), 'applied', CURRENT_DATE - INTERVAL '15 days', 'Applied via LinkedIn, strong match'),
(12, (SELECT id FROM job_opportunities WHERE title = 'Full Stack Engineer' AND user_id = 12 LIMIT 1), (SELECT id FROM companies WHERE name = 'Innovative Solutions Ltd' AND user_id = 12 LIMIT 1), 'applied', CURRENT_DATE - INTERVAL '12 days', 'Referral from colleague'),

-- Screening stage
(12, (SELECT id FROM job_opportunities WHERE title = 'DevOps Engineer' AND user_id = 12 LIMIT 1), (SELECT id FROM companies WHERE name = 'Global Systems AG' AND user_id = 12 LIMIT 1), 'screening', CURRENT_DATE - INTERVAL '8 days', 'Phone screen scheduled'),

-- Technical interview stage
(12, (SELECT id FROM job_opportunities WHERE title = 'Data Engineer' AND user_id = 12 LIMIT 1), (SELECT id FROM companies WHERE name = 'Data Analytics Pro' AND user_id = 12 LIMIT 1), 'technical', CURRENT_DATE - INTERVAL '5 days', 'Passed phone screen, technical round next week'),

-- Offer stage
(12, (SELECT id FROM job_opportunities WHERE title = 'Software Architect' AND user_id = 12 LIMIT 1), (SELECT id FROM companies WHERE name = 'Cloud Services Inc' AND user_id = 12 LIMIT 1), 'offer', CURRENT_DATE - INTERVAL '2 days', 'Received offer! Negotiating terms');

-- Create interviews
INSERT INTO interviews (user_id, application_id, interview_type, scheduled_at, duration_minutes, mode, status, notes) VALUES
-- Completed interview
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'technical' LIMIT 1), 'technical', CURRENT_DATE - INTERVAL '3 days' + TIME '14:00:00', 60, 'video', 'completed', 'Went well, discussed system design'),

-- Scheduled interviews
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'screening' LIMIT 1), 'hr', CURRENT_DATE + INTERVAL '1 day' + TIME '10:00:00', 30, 'phone', 'scheduled', 'Initial screening call'),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'technical' LIMIT 1), 'technical', CURRENT_DATE + INTERVAL '2 days' + TIME '15:00:00', 90, 'video', 'scheduled', 'Live coding round'),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'offer' LIMIT 1), 'managerial', CURRENT_DATE + INTERVAL '3 days' + TIME '11:00:00', 45, 'in-person', 'scheduled', 'Final round with CTO');

-- Create tasks
INSERT INTO tasks (user_id, application_id, title, description, task_type, priority, due_date, is_completed) VALUES
-- High priority tasks due today
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'screening' LIMIT 1), 'Prepare for HR screening', 'Research company culture and prepare answers for common HR questions', 'interview_prep', 'high', CURRENT_DATE, false),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'applied' LIMIT 1 OFFSET 1), 'Send follow-up email', 'Follow up on application submitted 12 days ago', 'follow_up', 'high', CURRENT_DATE, false),

-- Upcoming tasks
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'technical' LIMIT 1), 'Practice coding problems', 'Solve system design and coding problems on LeetCode', 'interview_prep', 'medium', CURRENT_DATE + INTERVAL '1 day', false),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'offer' LIMIT 1), 'Review offer letter', 'Analyze compensation package and benefits', 'other', 'high', CURRENT_DATE + INTERVAL '1 day', false),

-- Completed tasks
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'applied' LIMIT 1), 'Update resume', 'Tailored resume for backend developer position', 'resume_request', 'high', CURRENT_DATE - INTERVAL '16 days', true),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'technical' LIMIT 1), 'Submit technical test', 'Completed online coding assessment', 'confirmation', 'high', CURRENT_DATE - INTERVAL '6 days', true),
(12, NULL, 'Update LinkedIn profile', 'Add recent projects and skills', 'other', 'low', CURRENT_DATE - INTERVAL '10 days', true);

-- Create interactions (email-focused schema)
INSERT INTO interactions (user_id, application_id, interaction_type, direction, subject, content, occurred_at) VALUES
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'applied' LIMIT 1), 'email', 'outbound', 'Application for Senior Backend Developer', 'Initial application submitted via LinkedIn', CURRENT_DATE - INTERVAL '15 days' + TIME '09:00:00'),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'screening' LIMIT 1), 'call', 'inbound', 'Phone Screen Invitation', 'Recruiter called to schedule phone screen', CURRENT_DATE - INTERVAL '8 days' + TIME '14:30:00'),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'technical' LIMIT 1), 'email', 'inbound', 'Technical Interview Schedule', 'Tech lead sent interview details', CURRENT_DATE - INTERVAL '5 days' + TIME '10:15:00'),
(12, (SELECT id FROM applications WHERE user_id = 12 AND status = 'offer' LIMIT 1), 'call', 'inbound', 'Offer Discussion', 'VP Engineering extended offer and discussed compensation', CURRENT_DATE - INTERVAL '2 days' + TIME '16:00:00');

-- Summary counts
SELECT 
    'Companies created:' as info, COUNT(*) as count 
FROM companies WHERE user_id = 12
UNION ALL
SELECT 'Jobs created:', COUNT(*) FROM job_opportunities WHERE user_id = 12
UNION ALL
SELECT 'Applications created:', COUNT(*) FROM applications WHERE user_id = 12
UNION ALL
SELECT 'Interviews created:', COUNT(*) FROM interviews WHERE user_id = 12
UNION ALL
SELECT 'Tasks created:', COUNT(*) FROM tasks WHERE user_id = 12
UNION ALL
SELECT 'Interactions created:', COUNT(*) FROM interactions WHERE user_id = 12;
