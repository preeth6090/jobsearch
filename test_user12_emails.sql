-- Test Email Data for User 12
-- This script creates sample emails for testing the email feature

-- Insert email accounts for user 12 (Gmail account)
INSERT INTO email_accounts (user_id, email, provider, is_connected, last_synced_at, total_emails, unread_emails, created_at, updated_at)
VALUES 
(12, 'shalinivashist0195@gmail.com', 'GMAIL', true, CURRENT_TIMESTAMP, 15, 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (user_id, email) DO NOTHING;

-- Get the account ID (assuming it's the first account for user 12)
DO $$
DECLARE
    account_id_var bigint;
BEGIN
    SELECT id INTO account_id_var FROM email_accounts WHERE user_id = 12 LIMIT 1;

    -- Insert sample emails
    INSERT INTO emails (
        account_id, message_id, thread_id, "from", "to", subject, snippet, body, 
        received_at, is_read, is_starred, has_attachment, category, job_related, 
        sentiment, priority, labels, created_at, updated_at
    ) VALUES
    -- Job Application Confirmations
    (
        account_id_var,
        '<msg001@gmail.com>',
        'thread001',
        'careers@techcorp.com',
        'shalinivashist0195@gmail.com',
        'Application Received: Senior Software Engineer Position',
        'Thank you for your application. We have received your resume and will review it shortly.',
        '<p>Dear Candidate,</p><p>Thank you for applying to the Senior Software Engineer position at TechCorp. We have received your application and our hiring team will review it in the next 3-5 business days.</p><p>Best regards,<br>TechCorp Talent Team</p>',
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        false,
        true,
        false,
        'job_application',
        true,
        'positive',
        'high',
        ARRAY['inbox', 'important'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        account_id_var,
        '<msg002@gmail.com>',
        'thread002',
        'hr@innovateai.com',
        'shalinivashist0195@gmail.com',
        'Interview Invitation - Full Stack Developer Role',
        'We would like to invite you for an interview on Monday, December 16th at 10:00 AM.',
        '<p>Hi Shalini,</p><p>Congratulations! After reviewing your application for the Full Stack Developer position, we would like to invite you for a virtual interview.</p><p><strong>Interview Details:</strong><br>Date: Monday, December 16, 2024<br>Time: 10:00 AM - 11:00 AM EST<br>Format: Video call via Zoom</p><p>Please confirm your availability.</p><p>Best,<br>Sarah Johnson<br>HR Manager, InnovateAI</p>',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        false,
        true,
        true,
        'interview',
        true,
        'positive',
        'high',
        ARRAY['inbox', 'important'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        account_id_var,
        '<msg003@gmail.com>',
        'thread003',
        'talent@cloudservices.com',
        'shalinivashist0195@gmail.com',
        'Job Offer: Cloud Solutions Architect',
        'We are pleased to offer you the position of Cloud Solutions Architect.',
        '<p>Dear Shalini,</p><p>We are thrilled to extend an offer for the Cloud Solutions Architect position at Cloud Services Inc.</p><p><strong>Offer Details:</strong><br>Position: Cloud Solutions Architect<br>Salary: $140,000 - $160,000 per year<br>Start Date: January 15, 2025<br>Benefits: Health, Dental, Vision, 401k matching</p><p>Please review the attached offer letter and respond by December 20th.</p><p>Congratulations!<br>Michael Chen<br>Director of Talent Acquisition</p>',
        CURRENT_TIMESTAMP - INTERVAL '3 hours',
        false,
        true,
        true,
        'offer',
        true,
        'positive',
        'high',
        ARRAY['inbox', 'important', 'offer'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Interview Follow-ups
    (
        account_id_var,
        '<msg004@gmail.com>',
        'thread004',
        'recruiter@dataanalytics.com',
        'shalinivashist0195@gmail.com',
        'Thank you for interviewing with DataAnalytics Corp',
        'Thank you for taking the time to interview for the Data Engineer position.',
        '<p>Hi Shalini,</p><p>Thank you for meeting with our team yesterday. We enjoyed learning about your experience with data pipelines and AWS.</p><p>We are currently in the process of interviewing other candidates and will make a decision by the end of next week. We will be in touch soon.</p><p>Best regards,<br>Jessica Lee<br>Technical Recruiter</p>',
        CURRENT_TIMESTAMP - INTERVAL '5 hours',
        true,
        false,
        false,
        'interview',
        true,
        'neutral',
        'medium',
        ARRAY['inbox'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    (
        account_id_var,
        '<msg005@gmail.com>',
        'thread005',
        'hiring@fintech.com',
        'shalinivashist0195@gmail.com',
        'Next Steps - Backend Engineer Position',
        'We would like to move forward with the next round of interviews.',
        '<p>Dear Shalini,</p><p>We were impressed with your technical interview performance and would like to proceed to the final round.</p><p>The final round will include:<br>1. System Design Interview (60 mins)<br>2. Behavioral Interview with CTO (45 mins)</p><p>Please share your availability for next week.</p><p>Looking forward to speaking with you!<br>Alex Thompson<br>Engineering Manager</p>',
        CURRENT_TIMESTAMP - INTERVAL '12 hours',
        false,
        false,
        false,
        'interview',
        true,
        'positive',
        'high',
        ARRAY['inbox', 'follow-up'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Rejections
    (
        account_id_var,
        '<msg006@gmail.com>',
        'thread006',
        'noreply@startup.io',
        'shalinivashist0195@gmail.com',
        'Update on Your Application',
        'Thank you for your interest in the DevOps Engineer role.',
        '<p>Dear Applicant,</p><p>Thank you for your interest in the DevOps Engineer position at Startup.io. After careful consideration, we have decided to move forward with other candidates whose experience more closely aligns with our current needs.</p><p>We appreciate the time you invested in the application process and encourage you to apply for future openings.</p><p>Best wishes in your job search.</p>',
        CURRENT_TIMESTAMP - INTERVAL '4 days',
        true,
        false,
        false,
        'rejection',
        true,
        'negative',
        'low',
        ARRAY['inbox'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Networking
    (
        account_id_var,
        '<msg007@gmail.com>',
        'thread007',
        'john.doe@linkedin.com',
        'shalinivashist0195@gmail.com',
        'Great connecting at the Tech Conference!',
        'It was wonderful meeting you at the AWS Summit last week.',
        '<p>Hi Shalini,</p><p>It was great connecting with you at the AWS Summit last week! I really enjoyed our conversation about serverless architectures.</p><p>I would love to stay in touch and perhaps grab coffee sometime to discuss potential collaboration opportunities.</p><p>Let me know if you are free next week!</p><p>Cheers,<br>John Doe<br>Senior Cloud Architect, TechGiant Inc.</p>',
        CURRENT_TIMESTAMP - INTERVAL '6 days',
        true,
        false,
        false,
        'networking',
        true,
        'positive',
        'low',
        ARRAY['inbox', 'networking'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Recruiter Outreach
    (
        account_id_var,
        '<msg008@gmail.com>',
        'thread008',
        'jane.recruiter@staffing.com',
        'shalinivashist0195@gmail.com',
        'Exciting Opportunity: Lead Software Engineer at Fortune 500 Company',
        'I came across your profile and wanted to reach out about an exciting leadership role.',
        '<p>Hi Shalini,</p><p>I hope this email finds you well! I came across your LinkedIn profile and was very impressed with your background in full-stack development and cloud technologies.</p><p>I am currently working with a Fortune 500 client who is looking for a Lead Software Engineer to join their AI/ML team. The role offers:</p><ul><li>Salary range: $150,000 - $180,000</li><li>Fully remote work</li><li>Leadership opportunities</li><li>Cutting-edge AI projects</li></ul><p>Would you be open to a quick call this week to discuss?</p><p>Best,<br>Jane Smith<br>Senior Technical Recruiter</p>',
        CURRENT_TIMESTAMP - INTERVAL '8 hours',
        false,
        false,
        false,
        'job_application',
        true,
        'positive',
        'medium',
        ARRAY['inbox', 'recruiter'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Application Status Update
    (
        account_id_var,
        '<msg009@gmail.com>',
        'thread009',
        'careers@enterprise.com',
        'shalinivashist0195@gmail.com',
        'Application Status: Software Architect Position',
        'Your application is currently under review.',
        '<p>Dear Candidate,</p><p>This is an automated update on your application for the Software Architect position at Enterprise Solutions.</p><p>Status: Under Review<br>Submitted: 5 days ago<br>Next Update: Within 7 business days</p><p>Thank you for your patience.</p>',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        true,
        false,
        false,
        'job_application',
        true,
        'neutral',
        'low',
        ARRAY['inbox', 'automated'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Technical Assessment Invitation
    (
        account_id_var,
        '<msg010@gmail.com>',
        'thread010',
        'tech@codingchallenge.com',
        'shalinivashist0195@gmail.com',
        'Coding Challenge Invitation - Senior Developer Role',
        'Please complete the coding assessment within 48 hours.',
        '<p>Hello Shalini,</p><p>As the next step in our hiring process for the Senior Developer role, we would like you to complete a coding challenge.</p><p><strong>Challenge Details:</strong><br>Duration: 2 hours<br>Deadline: 48 hours from receipt<br>Topics: Algorithms, Data Structures, System Design</p><p>Click here to start: [Assessment Link]</p><p>Good luck!<br>TechTeam</p>',
        CURRENT_TIMESTAMP - INTERVAL '18 hours',
        false,
        true,
        false,
        'interview',
        true,
        'neutral',
        'high',
        ARRAY['inbox', 'assessment'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Informational
    (
        account_id_var,
        '<msg011@gmail.com>',
        'thread011',
        'newsletter@techdigest.com',
        'shalinivashist0195@gmail.com',
        'Top 10 Tech Jobs This Week',
        'Your weekly digest of the hottest tech opportunities.',
        '<p>This weeks top opportunities include:</p><ul><li>Senior React Developer at Meta - $180k</li><li>DevOps Lead at Amazon - $160k</li><li>ML Engineer at OpenAI - $200k</li></ul><p>Apply now!</p>',
        CURRENT_TIMESTAMP - INTERVAL '2 days',
        true,
        false,
        false,
        'other',
        true,
        'neutral',
        'low',
        ARRAY['inbox', 'newsletter'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Salary Negotiation
    (
        account_id_var,
        '<msg012@gmail.com>',
        'thread012',
        'compensation@bigtech.com',
        'shalinivashist0195@gmail.com',
        'Re: Salary Discussion for Senior Engineer Role',
        'We have reviewed your counter-offer request.',
        '<p>Hi Shalini,</p><p>Thank you for your interest in the Senior Engineer position and for sharing your salary expectations.</p><p>After discussions with our compensation team, we are pleased to offer:<br>Base Salary: $155,000<br>Signing Bonus: $10,000<br>Annual Bonus: Up to 15% of base<br>Stock Options: 5,000 shares vesting over 4 years</p><p>We hope this meets your expectations. Please let us know by Friday.</p><p>Best,<br>HR Team</p>',
        CURRENT_TIMESTAMP - INTERVAL '6 hours',
        false,
        true,
        true,
        'offer',
        true,
        'positive',
        'high',
        ARRAY['inbox', 'important', 'negotiation'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Reference Check Request
    (
        account_id_var,
        '<msg013@gmail.com>',
        'thread013',
        'background@verifyco.com',
        'shalinivashist0195@gmail.com',
        'Reference Check Request - Software Engineer Position',
        'Please provide references for final verification.',
        '<p>Dear Shalini,</p><p>As part of our final hiring process, we need to conduct reference checks. Please provide contact information for 2-3 professional references who can speak to your technical skills and work ethic.</p><p>Required information:<br>- Name<br>- Title<br>- Company<br>- Email<br>- Phone Number<br>- Relationship (Manager, Colleague, etc.)</p><p>Please submit within 24 hours.</p><p>Thank you!</p>',
        CURRENT_TIMESTAMP - INTERVAL '10 hours',
        false,
        false,
        false,
        'job_application',
        true,
        'neutral',
        'high',
        ARRAY['inbox', 'action-required'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Company Culture/Benefits Info
    (
        account_id_var,
        '<msg014@gmail.com>',
        'thread014',
        'team@awesomestartup.com',
        'shalinivashist0195@gmail.com',
        'Learn More About Our Team and Culture',
        'We thought you might like to learn more about life at AwesomeStartup.',
        '<p>Hi Shalini,</p><p>Thanks for your interest in joining AwesomeStartup! We wanted to share some information about our company culture and benefits:</p><ul><li>Flexible work hours</li><li>Unlimited PTO</li><li>Remote-first culture</li><li>Learning & development budget: $2,000/year</li><li>Home office stipend</li><li>Team retreats twice a year</li></ul><p>Check out our blog for employee stories: [Link]</p><p>Cheers,<br>The Team</p>',
        CURRENT_TIMESTAMP - INTERVAL '3 days',
        true,
        false,
        false,
        'networking',
        true,
        'positive',
        'low',
        ARRAY['inbox'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    ),
    
    -- Interview Preparation Resources
    (
        account_id_var,
        '<msg015@gmail.com>',
        'thread015',
        'prep@interviewpro.com',
        'shalinivashist0195@gmail.com',
        'Interview Preparation Resources for Your Upcoming Interview',
        'Here are some resources to help you prepare.',
        '<p>Hi Shalini,</p><p>As you prepare for your upcoming technical interview, here are some resources that might be helpful:</p><ul><li>System Design Interview Guide</li><li>Common Behavioral Questions</li><li>Coding Challenge Practice Problems</li><li>Company Research Tips</li></ul><p>Good luck with your interview!</p><p>Best,<br>Interview Prep Team</p>',
        CURRENT_TIMESTAMP - INTERVAL '1 day',
        true,
        false,
        true,
        'interview',
        true,
        'positive',
        'medium',
        ARRAY['inbox', 'resources'],
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
    );

END $$;

-- Update email account stats
UPDATE email_accounts 
SET 
    total_emails = (SELECT COUNT(*) FROM emails WHERE account_id = (SELECT id FROM email_accounts WHERE user_id = 12 LIMIT 1)),
    unread_emails = (SELECT COUNT(*) FROM emails WHERE account_id = (SELECT id FROM email_accounts WHERE user_id = 12 LIMIT 1) AND is_read = false),
    last_synced_at = CURRENT_TIMESTAMP
WHERE user_id = 12;

-- Verify the data
SELECT 
    'Email Accounts' as entity,
    COUNT(*) as count
FROM email_accounts 
WHERE user_id = 12
UNION ALL
SELECT 
    'Total Emails',
    COUNT(*)
FROM emails 
WHERE account_id = (SELECT id FROM email_accounts WHERE user_id = 12 LIMIT 1)
UNION ALL
SELECT 
    'Unread Emails',
    COUNT(*)
FROM emails 
WHERE account_id = (SELECT id FROM email_accounts WHERE user_id = 12 LIMIT 1) AND is_read = false
UNION ALL
SELECT 
    'Starred Emails',
    COUNT(*)
FROM emails 
WHERE account_id = (SELECT id FROM email_accounts WHERE user_id = 12 LIMIT 1) AND is_starred = true;
