export interface JDAnalysisRequest {
    jobDescription: string;
}

export interface JDAnalysisResponse {
    id: string;
    skills: {
        mustHave: string[];
        niceToHave: string[];
    };
    responsibilities: string[];
    qualifications: string[];
    matchScore: number;
    keywords: string[];
    suggestedResumeBullets: string[];
    summary: string;
    analyzedAt: string;
}
