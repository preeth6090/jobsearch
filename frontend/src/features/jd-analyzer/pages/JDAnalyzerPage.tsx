import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
    Upload,
    FileText,
    Sparkles,
    Mail,
    PlusCircle,
    Loader2,
    AlertCircle,
} from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import type { AIJDParseResponse } from '@/types/ai';
import { AISkillsAnalysis } from '../components/AISkillsAnalysis';
import { AIGapAnalysis } from '../components/AIGapAnalysis';
import { AIJobDetails } from '../components/AIJobDetails';
import { AIRecruiterEmailModal } from '../components/AIRecruiterEmailModal';

export default function JDAnalyzerPage() {
    const [jdText, setJdText] = useState('');
    const [analysis, setAnalysis] = useState<AIJDParseResponse | null>(null);
    const [activeTab, setActiveTab] = useState<'skills' | 'details' | 'gaps'>('skills');
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

    // Mutation for JD parsing
    const parseJDMutation = useMutation({
        mutationFn: async (jobDescription: string) => {
            return await apiClient.parseJobDescription({ jdText: jobDescription });
        },
        onSuccess: (response) => {
            // Unwrap AIResponse
            if (response.success && response.data) {
                setAnalysis(response.data);
                setActiveTab('skills');
            }
        },
        onError: (error) => {
            console.error('Failed to parse JD:', error);
            // Use mock data as fallback
            setAnalysis({
                jobDetails: {
                    title: 'Senior Software Engineer',
                    company: 'Tech Corp',
                    location: 'Bangalore, India',
                    experienceRequired: '5+ years',
                    salaryRange: '₹35-45 LPA',
                    companySize: 'Large (10000+ employees)',
                    employmentType: 'Full-time',
                },
                skills: {
                    primary: ['Java', 'Spring Boot', 'Microservices', 'Kubernetes', 'AWS'],
                    secondary: ['Docker', 'CI/CD', 'PostgreSQL', 'Redis', 'React'],
                },
                matchScore: 78,
                matchedSkills: ['Java', 'Spring Boot', 'Microservices', 'Docker', 'PostgreSQL'],
                missingSkills: ['Kubernetes', 'AWS', 'Redis'],
                responsibilities: [
                    'Design and develop scalable microservices architecture',
                    'Lead technical discussions and code reviews',
                    'Mentor junior developers and promote best practices',
                    'Collaborate with product teams to deliver features',
                    'Implement CI/CD pipelines and DevOps practices',
                ],
                qualifications: [
                    'Bachelor\'s degree in Computer Science or related field',
                    '5+ years of experience in Java/Spring Boot development',
                    'Strong understanding of distributed systems',
                    'Experience with cloud platforms (AWS/Azure/GCP)',
                    'Excellent problem-solving and communication skills',
                ],
                gapAnalysis: {
                    criticalGaps: [
                        {
                            skill: 'Kubernetes',
                            reason: 'Required for container orchestration in production environments',
                            priority: 'High',
                            estimatedLearningTime: '2-3 months',
                        },
                        {
                            skill: 'AWS',
                            reason: 'Primary cloud platform used by the company',
                            priority: 'High',
                            estimatedLearningTime: '1-2 months',
                        },
                    ],
                    strengths: [
                        {
                            skill: 'Java & Spring Boot',
                            reason: 'Core technology stack with strong expertise',
                        },
                        {
                            skill: 'Microservices Architecture',
                            reason: 'Proven experience in designing distributed systems',
                        },
                    ],
                    recommendations: [
                        'Complete AWS Solutions Architect certification',
                        'Build a personal project using Kubernetes for deployment',
                        'Highlight your Docker experience as it relates to Kubernetes',
                        'Take online courses for Redis caching patterns',
                        'Emphasize your microservices experience prominently in resume',
                    ],
                    overallAssessment:
                        'You have a strong foundation with 78% match. Focus on gaining hands-on experience with Kubernetes and AWS to become an excellent candidate. Your existing microservices and Docker knowledge will make the transition smoother.',
                },
            } as AIJDParseResponse);
        },
    });

    const handleAnalyze = () => {
        parseJDMutation.mutate(jdText);
    };

    const handleCreateOpportunity = () => {
        // TODO: Navigate to applications page with pre-filled data
        alert('Create Opportunity feature - will navigate to applications with JD data');
    };

    return (
        <PageContainer>
            <PageHeader
                title="JD Analyzer"
                description="Analyze job descriptions with AI-powered insights"
            />
            {analysis && (
                <div className="mb-6">
                    <Badge variant="default">
                        <Sparkles className="w-3 h-3 mr-1" />
                        AI Analysis Complete
                    </Badge>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Section */}
                <div className="space-y-4">
                    <div className="bg-card p-6 rounded-lg border border-border">
                        <h3 className="font-semibold text-lg mb-4">Paste Job Description</h3>

                        <textarea
                            value={jdText}
                            onChange={(e) => setJdText(e.target.value)}
                            placeholder="Paste the complete job description here..."
                            className="w-full h-96 p-4 bg-background border border-border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                        />

                        <div className="flex gap-2 mt-4">
                            <Button
                                onClick={handleAnalyze}
                                disabled={!jdText || parseJDMutation.isPending}
                                className="flex-1"
                            >
                                {parseJDMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Analyzing with AI...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Analyze JD
                                    </>
                                )}
                            </Button>
                            <Button variant="outline">
                                <Upload className="w-4 h-4 mr-2" />
                                Upload File
                            </Button>
                        </div>

                        {parseJDMutation.isError && (
                            <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-red-700 dark:text-red-300">
                                    Failed to analyze JD. Using mock data for demonstration.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons (when analysis is available) */}
                    {analysis && (
                        <div className="bg-card p-6 rounded-lg border border-border space-y-3">
                            <h3 className="font-semibold text-lg mb-4">Quick Actions</h3>
                            <Button
                                onClick={() => setIsEmailModalOpen(true)}
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <Mail className="w-4 h-4 mr-2" />
                                Generate Recruiter Email
                            </Button>
                            <Button
                                onClick={handleCreateOpportunity}
                                variant="outline"
                                className="w-full justify-start"
                            >
                                <PlusCircle className="w-4 h-4 mr-2" />
                                Create Opportunity
                            </Button>
                        </div>
                    )}
                </div>

                {/* Analysis Results */}
                <div className="space-y-4">
                    {analysis ? (
                        <>
                            {/* Tab Navigation */}
                            <div className="bg-card rounded-lg border border-border">
                                <div className="flex border-b border-border">
                                    <button
                                        onClick={() => setActiveTab('skills')}
                                        className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                                            activeTab === 'skills'
                                                ? 'text-primary border-b-2 border-primary'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Skills Analysis
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('details')}
                                        className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                                            activeTab === 'details'
                                                ? 'text-primary border-b-2 border-primary'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Job Details
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('gaps')}
                                        className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                                            activeTab === 'gaps'
                                                ? 'text-primary border-b-2 border-primary'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Gap Analysis
                                    </button>
                                </div>

                                {/* Tab Content */}
                                <div className="p-6">
                                    {activeTab === 'skills' && (
                                        <AISkillsAnalysis analysis={analysis} />
                                    )}
                                    {activeTab === 'details' && <AIJobDetails analysis={analysis} />}
                                    {activeTab === 'gaps' && <AIGapAnalysis analysis={analysis} />}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="bg-card p-12 rounded-lg border border-dashed border-border text-center">
                            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground mb-2">
                                Paste a job description and click "Analyze JD" to get started
                            </p>
                            <p className="text-sm text-muted-foreground">
                                AI will extract skills, match score, and provide detailed insights
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Recruiter Email Modal */}
            {analysis && (
                <AIRecruiterEmailModal
                    isOpen={isEmailModalOpen}
                    onClose={() => setIsEmailModalOpen(false)}
                    analysis={analysis}
                    jobTitle={analysis.jobDetails.title}
                    companyName={analysis.jobDetails.company}
                />
            )}
        </PageContainer>
    );
}
