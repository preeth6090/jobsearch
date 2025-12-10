import { http, HttpResponse } from 'msw';
import type { JDAnalysisRequest, JDAnalysisResponse } from '@/features/jdAnalyzer/types';
import type { AIJDParseResponse, AIResponse } from '@/types/ai';

export const jdHandlers = [
    // AI-powered JD parsing
    http.post('/api/ai/jd/parse', async () => {
        // Simulate AI analysis delay
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const response: AIResponse<AIJDParseResponse> = {
            success: true,
            data: {
                jobDetails: {
                    title: 'Senior Full Stack Developer',
                    company: 'Tech Innovations Inc',
                    location: 'Bangalore, India (Hybrid)',
                    experienceRequired: '5-8 years',
                    salaryRange: '₹30-45 LPA',
                    companySize: 'Mid-size (500-1000 employees)',
                    employmentType: 'Full-time',
                },
                skills: {
                    primary: [
                        'React',
                        'TypeScript',
                        'Node.js',
                        'MongoDB',
                        'RESTful APIs',
                        'Microservices',
                    ],
                    secondary: [
                        'AWS',
                        'Docker',
                        'Kubernetes',
                        'GraphQL',
                        'Redis',
                        'CI/CD',
                        'Jest',
                        'React Native',
                    ],
                },
                matchScore: 82,
                matchedSkills: [
                    'React',
                    'TypeScript',
                    'Node.js',
                    'RESTful APIs',
                    'MongoDB',
                    'Docker',
                ],
                missingSkills: ['Kubernetes', 'AWS', 'GraphQL', 'React Native'],
                responsibilities: [
                    'Design and develop scalable full-stack web applications using React and Node.js',
                    'Build and maintain microservices architecture with proper API design',
                    'Collaborate with product managers and designers to deliver user-centric features',
                    'Implement CI/CD pipelines and ensure code quality through testing',
                    'Mentor junior developers and conduct code reviews',
                    'Participate in system design discussions and architecture decisions',
                ],
                qualifications: [
                    "Bachelor's or Master's degree in Computer Science or related field",
                    '5-8 years of professional software development experience',
                    'Strong expertise in React, TypeScript, and modern JavaScript',
                    'Experience with Node.js and building RESTful APIs',
                    'Proficiency with MongoDB or other NoSQL databases',
                    'Understanding of microservices architecture and containerization',
                    'Excellent problem-solving and communication skills',
                ],
                gapAnalysis: {
                    criticalGaps: [
                        {
                            skill: 'Kubernetes',
                            reason:
                                'Essential for container orchestration in production. Company uses K8s for all deployments.',
                            priority: 'High',
                            estimatedLearningTime: '2-3 months',
                        },
                        {
                            skill: 'AWS Cloud Services',
                            reason:
                                'Primary infrastructure platform. Knowledge of EC2, S3, Lambda, and RDS required.',
                            priority: 'High',
                            estimatedLearningTime: '1-2 months',
                        },
                        {
                            skill: 'GraphQL',
                            reason:
                                'Used for some internal APIs. REST experience helps but GraphQL has unique concepts.',
                            priority: 'Medium',
                            estimatedLearningTime: '3-4 weeks',
                        },
                    ],
                    strengths: [
                        {
                            skill: 'React & TypeScript',
                            reason:
                                'Core frontend stack. Your expertise here is exactly what they need.',
                        },
                        {
                            skill: 'Node.js & RESTful APIs',
                            reason:
                                'Backend foundation is solid. Microservices experience is a big plus.',
                        },
                        {
                            skill: 'MongoDB',
                            reason:
                                'Primary database choice. Your NoSQL experience aligns perfectly.',
                        },
                        {
                            skill: 'Docker',
                            reason:
                                'Understanding containers will help with K8s learning curve.',
                        },
                    ],
                    recommendations: [
                        'Complete AWS Solutions Architect Associate certification or equivalent hands-on learning',
                        'Build a personal project deploying to Kubernetes (use Minikube or Kind locally)',
                        'Take "GraphQL with Node.js" course on Udemy or similar platform',
                        'Highlight your Docker experience prominently - it shows containerization knowledge',
                        'Emphasize your microservices architecture experience in resume and interviews',
                        'Prepare examples of scalable systems you\'ve built with React and Node.js',
                        'Mention any experience with cloud providers even if not AWS (Azure/GCP)',
                    ],
                    overallAssessment:
                        'You have a strong 82% match with this role! Your React, TypeScript, Node.js, and MongoDB expertise aligns perfectly with their core stack. The main gaps are in cloud infrastructure (AWS, Kubernetes) which are learnable skills. Your Docker experience shows you understand containerization, making K8s easier to pick up. Focus your preparation on AWS fundamentals and Kubernetes basics, and you\'ll be an excellent candidate. Consider mentioning your willingness to learn and adapt in your application.',
                },
                seniorityLevel: 'senior',
                roleType: 'Full Stack Engineering',
                gaps: ['Kubernetes', 'AWS', 'GraphQL', 'React Native'],
                strengths: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Docker', 'Microservices'],
                extractedInfo: {
                    company: 'Tech Innovations Inc',
                    location: 'Bangalore, India (Hybrid)',
                    salaryRange: '₹30-45 LPA',
                    benefits: [
                        'Health Insurance',
                        'Flexible Work Hours',
                        'Remote Work Options',
                        'Learning & Development Budget',
                    ],
                },
                tailoredEmail: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Full Stack Developer position at Tech Innovations Inc. With over 5 years of experience building scalable web applications using React, TypeScript, and Node.js, I believe I would be an excellent fit for your team.

Key highlights that align with your requirements:

1. Proven expertise in React and TypeScript for building complex, performant UIs
2. Extensive experience with Node.js microservices and RESTful API design
3. Strong background in MongoDB and NoSQL database architecture
4. Hands-on experience with Docker containerization and CI/CD pipelines
5. Track record of mentoring developers and leading technical initiatives

I'm particularly excited about your microservices architecture and would love to contribute my experience in building distributed systems. While I'm continuing to deepen my knowledge in Kubernetes and AWS (currently working on certifications), my Docker expertise and cloud-native mindset position me well to quickly adapt to your infrastructure.

I would welcome the opportunity to discuss how my background in full-stack development can contribute to Tech Innovations Inc's success. Thank you for considering my application.

Best regards,
[Your Name]`,
            },
        };

        return HttpResponse.json(response);
    }),

    // Generate recruiter email
    http.post('/api/ai/jd/generate-email', async ({ request: _request }) => {
        await new Promise((resolve) => setTimeout(resolve, 1500));

        return HttpResponse.json({
            subject: 'Application for Senior Full Stack Developer Position',
            body: `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Full Stack Developer position. With my expertise in React, TypeScript, Node.js, and MongoDB, I believe I would be an excellent fit for this role.

Key highlights of my qualifications:
1. Proven experience with React and TypeScript
2. Strong background in Node.js and RESTful APIs
3. Expertise in MongoDB and database design
4. Experience with Docker and microservices architecture

I would welcome the opportunity to discuss how my background aligns with your needs.

Best regards,
[Your Name]`,
        });
    }),

    // Legacy JD analysis endpoint (keep for backwards compatibility)
    http.post('/api/jd/analyze', async ({ request }) => {
        const body = (await request.json()) as JDAnalysisRequest;

        // Simulate AI analysis delay
        await new Promise((resolve) => setTimeout(resolve, 1500));

        const response: JDAnalysisResponse = {
            id: 'analysis-' + Date.now(),
            skills: {
                mustHave: [
                    'React',
                    'TypeScript',
                    'Node.js',
                    '5+ years experience',
                    'RESTful APIs',
                ],
                niceToHave: [
                    'AWS/Cloud experience',
                    'GraphQL',
                    'Docker/Kubernetes',
                    'CI/CD',
                ],
            },
            responsibilities: [
                'Design and develop scalable web applications',
                'Collaborate with cross-functional teams',
                'Mentor junior developers',
                'Participate in code reviews',
            ],
            qualifications: [
                "Bachelor's degree in Computer Science or related field",
                '5+ years of professional experience',
                'Strong problem-solving skills',
                'Excellent communication skills',
            ],
            matchScore: 85,
            keywords: [
                'React',
                'TypeScript',
                'Node.js',
                'Microservices',
                'Agile',
                'REST',
                'GraphQL',
                'Testing',
            ],
            suggestedResumeBullets: [
                'Developed and maintained React-based web applications serving 1M+ users',
                'Led migration from JavaScript to TypeScript, improving code quality by 40%',
                'Architected microservices using Node.js and Express, reducing API latency by 30%',
                'Mentored team of 5 junior developers in React and TypeScript best practices',
            ],
            summary: `This role requires a senior-level full-stack engineer with strong React and TypeScript expertise. 
The position emphasizes building scalable applications and mentoring. ${body.jobDescription.substring(0, 100)}...`,
            analyzedAt: new Date().toISOString(),
        };

        return HttpResponse.json(response);
    }),
];
