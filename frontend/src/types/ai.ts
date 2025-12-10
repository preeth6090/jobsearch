// AI-related types for Email Intelligence
export interface EmailIntegrationStatus {
    connected: boolean;
    lastSyncTime: string | null;
    jobEmailsDetected: number;
    email?: string;
    error?: string;
}

export interface EmailSyncRequest {
    force?: boolean;
}

export interface EmailSyncResponse {
    success: boolean;
    emailsProcessed: number;
    newApplications: number;
    newInteractions: number;
    errors?: string[];
}

export interface EmailClassification {
    type: 'jd' | 'resume_request' | 'interview_schedule' | 'follow_up' | 'offer' | 'rejection' | 'general';
    confidence: number;
    extractedFields: {
        company?: string;
        role?: string;
        location?: string;
        ctc?: string;
        interviewDate?: string;
        interviewTime?: string;
        recruiter?: string;
        requiredActions?: string[];
    };
}

export interface AIEmailReplyRequest {
    applicationId: string;
    context: string;
    tone: 'formal' | 'neutral' | 'friendly';
    replyTo?: string;
}

export interface AIEmailReplyResponse {
    subject: string;
    body: string;
    suggestions?: string[];
}

// AI-related types for Applications & Pipeline
export interface AIStageUpdate {
    previousStage: string;
    newStage: string;
    reason: string;
    source: 'email' | 'interaction' | 'manual';
    confidence: number;
    timestamp: string;
}

export interface AINextAction {
    action: string;
    priority: 'high' | 'medium' | 'low';
    reason: string;
    dueDate?: string;
}

export interface AIStageExplanation {
    currentStage: string;
    reasoning: string;
    nextSteps: string[];
    estimatedTimeToNextStage?: string;
}

// AI-related types for Tasks & Daily Summary
export interface AITask {
    title: string;
    description: string;
    dueDate: string;
    priority: 'high' | 'medium' | 'low';
    aiGenerated: boolean;
    source?: string;
    relatedApplicationId?: string;
}

export interface AITaskRefinementRequest {
    taskDescription: string;
    context?: string;
}

export interface AITaskRefinementResponse {
    refinedTitle: string;
    refinedDescription: string;
    suggestedDueDate: string;
    suggestedPriority: 'high' | 'medium' | 'low';
    reasoning: string;
}

export interface AIDailySummary {
    date: string;
    newEmails: number;
    stageChanges: Array<{
        applicationId: string;
        companyName: string;
        oldStage: string;
        newStage: string;
    }>;
    completedTasks: number;
    pendingTasks: number;
    summary: string;
    highlights: string[];
}

export interface AINextDayPlan {
    date: string;
    priorityTasks: Array<{
        taskId: string;
        title: string;
        priority: 'high' | 'medium' | 'low';
        reason: string;
        estimatedDuration?: string;
    }>;
    upcomingInterviews: Array<{
        applicationId: string;
        companyName: string;
        interviewType: string;
        dateTime: string;
        prepSuggestions: string[];
    }>;
    followUps: Array<{
        applicationId: string;
        companyName: string;
        action: string;
        reason: string;
    }>;
}

// AI-related types for JD Analyzer
export interface AIJDParseRequest {
    jdText: string;
    userId?: string;
}

export interface AIJDParseResponse {
    jobDetails: {
        title: string;
        company: string;
        location: string;
        experienceRequired: string;
        salaryRange?: string;
        companySize?: string;
        employmentType?: string;
    };
    skills: {
        primary: string[];
        secondary: string[];
    };
    matchScore: number; // 0-100
    matchedSkills: string[];
    missingSkills: string[];
    responsibilities: string[];
    qualifications: string[];
    gapAnalysis: {
        criticalGaps: Array<{
            skill: string;
            reason: string;
            priority: 'High' | 'Medium' | 'Low';
            estimatedLearningTime?: string;
        }>;
        strengths: Array<{
            skill: string;
            reason: string;
        }>;
        recommendations: string[];
        overallAssessment: string;
    };
    seniorityLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'principal';
    roleType: string;
    gaps: string[];
    strengths: string[];
    extractedInfo: {
        company?: string;
        location?: string;
        salaryRange?: string;
        benefits?: string[];
    };
    tailoredEmail: string;
}

export interface AIJDMatchScore {
    overall: number;
    skillsMatch: number;
    experienceMatch: number;
    details: {
        matchedSkills: string[];
        missingSkills: string[];
        relevantExperience: string[];
    };
}

// AI-related types for Interview Coach
export interface AICoachProfile {
    resumeText?: string;
    resumeUrl?: string;
    preferredRoles: string[];
    focusAreas: string[];
    experience: number;
    skills: string[];
}

export interface AICoachSession {
    id: string;
    userId: string;
    role: string;
    skills: string[];
    sessionType: 'technical' | 'behavioral' | 'system_design' | 'mixed';
    mode: 'text' | 'voice';
    status: 'active' | 'completed' | 'paused';
    questionsAsked: number;
    averageScore: number;
    startTime: string;
    endTime?: string;
    weakAreas: string[];
}

export interface AICoachQuestion {
    id: string;
    sessionId: string;
    question: string;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    expectedPoints: string[];
}

export interface AICoachAnswerRequest {
    sessionId: string;
    questionId: string;
    answer: string;
    audioUrl?: string; // For voice mode
}

export interface AICoachAnswerEvaluation {
    questionId: string;
    score: number; // 0-10
    strengths: string[];
    weaknesses: string[];
    suggestedImprovement: string;
    keyPointsCovered: string[];
    keyPointsMissed: string[];
}

export interface AICoachSessionSummary {
    sessionId: string;
    totalQuestions: number;
    averageScore: number;
    strengths: string[];
    weaknesses: string[];
    recurringWeakTopics: string[];
    improvementSuggestions: string[];
    nextSteps: string[];
}

// AI-related types for Insights & Analytics
export interface AIStrengthsWeaknesses {
    strengths: Array<{
        area: string;
        score: number;
        explanation: string;
        examples: string[];
    }>;
    weaknesses: Array<{
        area: string;
        score: number;
        explanation: string;
        improvementTips: string[];
        suggestions?: string[];
    }>;
    overallProfile: string;
    overallSummary?: string;
}

export interface AIImprovementPlan {
    weeklyGoals: string[];
    topicsToFocus: Array<{
        topic: string;
        priority: 'High' | 'Medium' | 'Low';
        estimatedTime: string;
        resources: string[];
    }>;
    practiceSchedule: {
        questionsPerDay: number;
        recommendedSessionDuration: string;
        focusAreas: string[];
    };
    milestones: Array<{
        title: string;
        targetDate: string;
        criteria: string[];
    }>;
}

export interface AITrendingTopic {
    topic: string;
    category: string;
    trend: 'rising' | 'hot' | 'stable' | 'declining';
    relevanceScore: number;
    sources: string[];
    keyPoints: string[];
    practiceQuestionSuggestions: string[];
    description?: string;
    whyItMatters?: string;
    relatedSkills?: string[];
    sourceUrl?: string;
}

// AI-related types for Settings
export interface AISettings {
    provider: 'gemini' | 'openai' | 'claude';
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
    streamingEnabled: boolean;
    features: {
        emailAI: boolean;
        jdAnalyzer: boolean;
        interviewCoach: boolean;
        insights: boolean;
    };
}

export interface AIProviderStatus {
    provider: string;
    connected: boolean;
    model: string;
    lastUsed?: string;
    requestsToday?: number;
    error?: string;
}

export interface WebSearchSettings {
    provider: 'google' | 'serpapi' | 'bing';
    apiKey: string;
    enabled: boolean;
}

// AI Chat Assistant types
export interface AIChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    context?: Record<string, any>;
    streaming?: boolean;
}

export interface AIChatRequest {
    message: string;
    context?: {
        currentPage?: string;
        applicationId?: string;
        taskId?: string;
        sessionId?: string;
    };
    conversationId?: string;
}

export interface AIChatResponse {
    id: string;
    message: string;
    suggestions?: string[];
    actions?: Array<{
        label: string;
        action: string;
        params?: Record<string, any>;
    }>;
}

// Streaming response type
export interface AIStreamChunk {
    delta: string;
    done: boolean;
    metadata?: Record<string, any>;
}

// Generic AI response wrapper
export interface AIResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    requestId?: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
}
