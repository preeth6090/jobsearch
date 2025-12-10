import { http, HttpResponse, delay } from 'msw';

export const insightsHandlers = [
    // Get AI Strengths & Weaknesses
    http.get('/api/ai/insights/strengths-weaknesses', async () => {
        await delay(800);
        return HttpResponse.json({
            strengths: [
                {
                    area: 'Technical Skills',
                    score: 8.5,
                    explanation:
                        'Strong foundation in modern web technologies including React, TypeScript, and Node.js. Demonstrated ability to build scalable applications.',
                    examples: [
                        'Successfully implemented complex state management using Zustand',
                        'Built responsive UI components with Tailwind CSS',
                        'Integrated RESTful APIs with proper error handling',
                    ],
                },
                {
                    area: 'Problem Solving',
                    score: 8.0,
                    explanation:
                        'Good analytical skills with ability to break down complex problems into manageable tasks.',
                    examples: [
                        'Debugged and resolved critical production issues',
                        'Optimized application performance by 40%',
                        'Implemented efficient data structures for better performance',
                    ],
                },
                {
                    area: 'Communication',
                    score: 7.5,
                    explanation:
                        'Clear written communication in code documentation and commit messages. Active participation in code reviews.',
                    examples: [
                        'Well-documented code with comprehensive comments',
                        'Detailed pull request descriptions',
                        'Effective collaboration with team members',
                    ],
                },
            ],
            weaknesses: [
                {
                    area: 'System Design',
                    score: 6.0,
                    explanation:
                        'Limited experience with large-scale system architecture. Need more exposure to distributed systems and microservices.',
                    improvementTips: [
                        'Study system design patterns and principles',
                        'Practice designing scalable systems',
                        'Learn about load balancing and caching strategies',
                        'Understand CAP theorem and trade-offs',
                    ],
                },
                {
                    area: 'Testing',
                    score: 6.5,
                    explanation:
                        'Basic understanding of testing but lacking experience with comprehensive test coverage and TDD practices.',
                    improvementTips: [
                        'Learn Test-Driven Development (TDD) methodology',
                        'Practice writing unit and integration tests',
                        'Explore testing frameworks like Jest and React Testing Library',
                        'Aim for 80%+ code coverage in projects',
                    ],
                },
                {
                    area: 'Cloud Technologies',
                    score: 5.5,
                    explanation:
                        'Basic familiarity with cloud platforms but need hands-on experience with deployment and infrastructure management.',
                    improvementTips: [
                        'Get AWS or Azure certification',
                        'Deploy personal projects to cloud platforms',
                        'Learn about CI/CD pipelines',
                        'Study containerization with Docker and Kubernetes',
                    ],
                },
            ],
            overallProfile:
                'You demonstrate strong technical fundamentals with excellent proficiency in modern web development. Your problem-solving abilities are commendable, showing analytical thinking and structured approaches. To advance to senior roles, focus on expanding your knowledge in system design, comprehensive testing practices, and cloud technologies. Consider working on larger-scale projects that challenge your architectural skills.',
        });
    }),

    // Get AI Improvement Plan
    http.get('/api/ai/insights/improvement-plan', async () => {
        await delay(800);
        return HttpResponse.json({
            weeklyGoals: [
                'Complete 5 system design problems on LeetCode',
                'Write unit tests for 3 existing projects',
                'Deploy one application to AWS with CI/CD',
                'Read 2 chapters from "Designing Data-Intensive Applications"',
                'Practice 10 behavioral interview questions',
            ],
            topicsToFocus: [
                {
                    topic: 'System Design Fundamentals',
                    priority: 'High',
                    estimatedTime: '4-6 weeks',
                    resources: [
                        'Grokking the System Design Interview (educative.io)',
                        'System Design Primer (GitHub)',
                        'Designing Data-Intensive Applications (Book)',
                    ],
                },
                {
                    topic: 'Advanced Testing Strategies',
                    priority: 'High',
                    estimatedTime: '2-3 weeks',
                    resources: [
                        'Jest Documentation and Best Practices',
                        'React Testing Library Course',
                        'Test-Driven Development with React',
                    ],
                },
                {
                    topic: 'AWS Cloud Services',
                    priority: 'Medium',
                    estimatedTime: '6-8 weeks',
                    resources: [
                        'AWS Certified Solutions Architect Course',
                        'AWS Free Tier Projects',
                        'Serverless Framework Documentation',
                    ],
                },
                {
                    topic: 'Microservices Architecture',
                    priority: 'Medium',
                    estimatedTime: '4-5 weeks',
                    resources: [
                        'Microservices Patterns (Book)',
                        'Building Microservices with Node.js',
                        'Docker and Kubernetes Tutorial',
                    ],
                },
                {
                    topic: 'Database Optimization',
                    priority: 'Low',
                    estimatedTime: '3-4 weeks',
                    resources: [
                        'SQL Performance Explained (Book)',
                        'MongoDB University Courses',
                        'Database Indexing Strategies',
                    ],
                },
            ],
            practiceSchedule: {
                questionsPerDay: 2,
                recommendedSessionDuration: '1-2 hours',
                focusAreas: ['System Design', 'Testing', 'Behavioral Questions'],
            },
            milestones: [
                {
                    title: 'Complete System Design Foundation',
                    targetDate: '2026-01-15',
                    criteria: [
                        'Design and document 10 system architectures',
                        'Understand trade-offs for different design choices',
                        'Be able to explain scaling strategies',
                    ],
                },
                {
                    title: 'Achieve 80% Test Coverage',
                    targetDate: '2026-02-01',
                    criteria: [
                        'Add comprehensive tests to 3 projects',
                        'Practice TDD on new features',
                        'Understand testing pyramid concept',
                    ],
                },
                {
                    title: 'Deploy Production Application to AWS',
                    targetDate: '2026-02-28',
                    criteria: [
                        'Set up CI/CD pipeline with GitHub Actions',
                        'Configure auto-scaling and load balancing',
                        'Implement monitoring and logging',
                    ],
                },
                {
                    title: 'Master Behavioral Interviews',
                    targetDate: '2026-03-15',
                    criteria: [
                        'Prepare STAR stories for 20+ scenarios',
                        'Practice with mock interviews',
                        'Record and review your responses',
                    ],
                },
            ],
        });
    }),

    // Get AI Trending Topics
    http.get('/api/ai/insights/trending-topics', async () => {
        await delay(800);
        return HttpResponse.json([
            {
                topic: 'AI-Powered Development Tools',
                category: 'Software Engineering',
                trend: 'hot',
                relevanceScore: 95,
                sources: [
                    'https://github.com/features/copilot',
                    'https://openai.com/blog/chatgpt',
                ],
                keyPoints: [
                    'GitHub Copilot and ChatGPT are transforming developer workflows',
                    'AI code assistants can boost productivity by 30-40%',
                    'Understanding how to effectively prompt AI tools is becoming essential',
                    'Companies are actively seeking developers skilled in AI pair programming',
                ],
                practiceQuestionSuggestions: [
                    'How would you integrate AI coding assistants into your development workflow?',
                    'What are the limitations and ethical considerations of AI-generated code?',
                    'Describe a scenario where AI tools significantly improved your productivity',
                ],
            },
            {
                topic: 'React Server Components',
                category: 'Frontend Development',
                trend: 'rising',
                relevanceScore: 88,
                sources: [
                    'https://react.dev/blog/2023/03/22/react-labs-what-we-have-been-working-on-march-2023',
                ],
                keyPoints: [
                    'Next.js 13+ with App Router uses Server Components by default',
                    'Improved performance with reduced JavaScript bundle sizes',
                    'Better SEO and initial page load times',
                    'Shift from client-side to server-side rendering patterns',
                ],
                practiceQuestionSuggestions: [
                    'Explain the difference between Server and Client Components',
                    'When would you choose Server Components over Client Components?',
                    'How do Server Components improve application performance?',
                ],
            },
            {
                topic: 'Edge Computing & CDN',
                category: 'Infrastructure',
                trend: 'rising',
                relevanceScore: 82,
                sources: ['https://vercel.com/docs/concepts/edge-network/overview'],
                keyPoints: [
                    'Edge functions enable running code closer to users',
                    'Reduced latency for global applications',
                    'Cloudflare Workers and Vercel Edge Functions gaining adoption',
                    'Important for real-time applications and APIs',
                ],
                practiceQuestionSuggestions: [
                    'What are the benefits of edge computing over traditional cloud?',
                    'How would you design a globally distributed application?',
                    'Explain the use case for edge functions',
                ],
            },
            {
                topic: 'TypeScript 5.0+ Features',
                category: 'Programming Languages',
                trend: 'stable',
                relevanceScore: 90,
                sources: ['https://devblogs.microsoft.com/typescript/'],
                keyPoints: [
                    'Decorators are now stable and widely used',
                    'Improved type inference and error messages',
                    'Better performance in large codebases',
                    'TypeScript adoption continues to grow (85%+ of new projects)',
                ],
                practiceQuestionSuggestions: [
                    'What are the benefits of using TypeScript over JavaScript?',
                    'Explain advanced TypeScript features like mapped types and conditional types',
                    'How do you handle type safety with external APIs?',
                ],
            },
            {
                topic: 'Micro-Frontends',
                category: 'Architecture',
                trend: 'stable',
                relevanceScore: 75,
                sources: ['https://micro-frontends.org/'],
                keyPoints: [
                    'Breaking monolithic frontends into smaller, manageable pieces',
                    'Independent deployment and team autonomy',
                    'Used by large organizations like Spotify and IKEA',
                    'Requires careful consideration of shared state and styling',
                ],
                practiceQuestionSuggestions: [
                    'What problems do micro-frontends solve?',
                    'What are the challenges of implementing micro-frontend architecture?',
                    'How would you handle shared components across micro-frontends?',
                ],
            },
            {
                topic: 'WebAssembly (WASM)',
                category: 'Performance',
                trend: 'rising',
                relevanceScore: 70,
                sources: ['https://webassembly.org/'],
                keyPoints: [
                    'Near-native performance in web browsers',
                    'Used for compute-intensive tasks like video/image processing',
                    'Languages like Rust and C++ can compile to WASM',
                    'Growing ecosystem with tools like Emscripten',
                ],
                practiceQuestionSuggestions: [
                    'What are the use cases for WebAssembly?',
                    'How does WASM compare to JavaScript in terms of performance?',
                    'Describe a scenario where you would use WebAssembly',
                ],
            },
        ]);
    }),
];
