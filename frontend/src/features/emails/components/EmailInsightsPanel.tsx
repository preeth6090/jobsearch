import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, AlertCircle, CheckCircle, Clock, Lightbulb, Loader2 } from 'lucide-react';
import type { Email } from '../api/emailsApi';

interface EmailInsightsProps {
    email: Email;
}

interface EmailInsights {
    sentiment: 'positive' | 'negative' | 'neutral';
    priority: number; // 1-5
    keyPoints: string[];
    suggestedActions: string[];
    category: string;
    companyName?: string;
    roleName?: string;
    interviewDate?: string;
}

export function EmailInsightsPanel({ email }: EmailInsightsProps) {
    const [insights, setInsights] = useState<EmailInsights | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        analyzeEmail();
    }, [email.id]);

    const analyzeEmail = async () => {
        setLoading(true);
        setError(null);
        
        try {
            // Call AI service to extract insights using Groq
            const response = await fetch('http://localhost:8086/ai/email/insights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subject: email.subject,
                    body: email.body || email.snippet,
                    category: email.category || 'OTHER',
                }),
            });

            const data = await response.json();
            
            if (data.success && data.data) {
                const aiInsights = data.data;
                const keyPointsData = aiInsights.keyPoints || {};
                
                setInsights({
                    sentiment: aiInsights.sentiment || 'neutral',
                    priority: aiInsights.priority || 3,
                    keyPoints: extractKeyPointsFromData(keyPointsData),
                    suggestedActions: aiInsights.suggestedActions || [],
                    category: aiInsights.category || email.category || 'OTHER',
                    companyName: keyPointsData.company,
                    roleName: keyPointsData.role,
                    interviewDate: keyPointsData.interviewDate,
                });
            } else {
                // Fallback to keyword-based analysis
                setInsights({
                    sentiment: determineSentiment(email.subject, email.body),
                    priority: calculatePriority(email.subject, email.body),
                    keyPoints: [],
                    suggestedActions: generateActions(email.category || 'OTHER'),
                    category: email.category || 'OTHER',
                });
            }
        } catch (err) {
            console.error('Failed to analyze email:', err);
            // Fallback to keyword-based analysis
            setInsights({
                sentiment: 'neutral',
                priority: calculatePriority(email.subject, email.body),
                keyPoints: [],
                suggestedActions: generateActions(email.category || 'OTHER'),
                category: email.category || 'OTHER',
            });
        } finally {
            setLoading(false);
        }
    };
    
    const extractKeyPointsFromData = (keyPointsData: any): string[] => {
        const points: string[] = [];
        
        if (keyPointsData.company) points.push(`Company: ${keyPointsData.company}`);
        if (keyPointsData.role) points.push(`Role: ${keyPointsData.role}`);
        if (keyPointsData.location) points.push(`Location: ${keyPointsData.location}`);
        if (keyPointsData.ctc) points.push(`CTC: ${keyPointsData.ctc}`);
        if (keyPointsData.interviewDate) points.push(`Interview Date: ${keyPointsData.interviewDate}`);
        
        return points;
    };

    const calculatePriority = (subject: string, body: string): number => {
        const text = (subject + ' ' + (body || '')).toLowerCase();
        let priority = 3; // Default medium priority
        
        if (text.includes('urgent') || text.includes('immediate')) priority = 5;
        if (text.includes('offer') || text.includes('interview')) priority = 5;
        if (text.includes('final round') || text.includes('last step')) priority = 5;
        if (text.includes('rejection') || text.includes('not selected')) priority = 2;
        
        return Math.min(5, priority);
    };

    const generateActions = (category: string): string[] => {
        const actionMap: Record<string, string[]> = {
            'INTERVIEW': [
                'Schedule interview on calendar',
                'Prepare company research',
                'Review common interview questions',
            ],
            'OFFER': [
                'Review offer details carefully',
                'Negotiate if needed',
                'Send acceptance or decline',
            ],
            'REJECTION': [
                'Update application status',
                'Request feedback if appropriate',
                'Continue job search',
            ],
            'JD': [
                'Review job requirements',
                'Tailor resume for position',
                'Submit application',
            ],
            'RESUME_REQUEST': [
                'Send updated resume',
                'Prepare portfolio',
                'Follow up if no response',
            ],
            'FOLLOW_UP': [
                'Respond promptly',
                'Provide requested information',
                'Express continued interest',
            ],
        };
        
        return actionMap[category] || [
            'Review email carefully',
            'Respond appropriately',
            'Take necessary action',
        ];
    };

    if (loading) {
        return (
            <div className="bg-card border border-border rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">AI Insights</h3>
                </div>
                <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    <span className="ml-2 text-sm text-muted-foreground">Analyzing email...</span>
                </div>
            </div>
        );
    }

    if (error || !insights) {
        return (
            <div className="bg-card border border-border rounded-lg p-6">
                <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">AI Insights</h3>
                </div>
                <div className="text-center py-4 text-sm text-muted-foreground">
                    {error || 'Unable to generate insights'}
                </div>
            </div>
        );
    }

    const sentimentConfig = {
        positive: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', label: 'Positive' },
        negative: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', label: 'Negative' },
        neutral: { icon: Clock, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20', label: 'Neutral' },
    };

    const sentiment = sentimentConfig[insights.sentiment];
    const SentimentIcon = sentiment.icon;

    return (
        <div className="bg-card border border-border rounded-lg p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">AI Insights</h3>
            </div>

            {/* Sentiment & Priority */}
            <div className="grid grid-cols-2 gap-4">
                <div className={`${sentiment.bg} rounded-lg p-4`}>
                    <div className="flex items-center gap-2 mb-1">
                        <SentimentIcon className={`w-4 h-4 ${sentiment.color}`} />
                        <span className="text-xs font-medium text-muted-foreground">Sentiment</span>
                    </div>
                    <p className="font-semibold">{sentiment.label}</p>
                </div>

                <div className="bg-primary/10 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        <span className="text-xs font-medium text-muted-foreground">Priority</span>
                    </div>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div
                                key={i}
                                className={`w-2 h-6 rounded-sm ${
                                    i < insights.priority ? 'bg-primary' : 'bg-muted'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Key Points */}
            {insights.keyPoints.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Key Information
                    </h4>
                    <ul className="space-y-2">
                        {insights.keyPoints.map((point, index) => (
                            <li key={index} className="text-sm flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Suggested Actions */}
            {insights.suggestedActions.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Suggested Actions
                    </h4>
                    <ul className="space-y-2">
                        {insights.suggestedActions.map((action, index) => (
                            <li key={index} className="flex items-start gap-2">
                                <input
                                    type="checkbox"
                                    className="mt-1 rounded border-border"
                                />
                                <span className="text-sm">{action}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Quick Stats */}
            <div className="pt-4 border-t border-border">
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-2xl font-bold text-primary">{insights.category}</p>
                        <p className="text-xs text-muted-foreground mt-1">Category</p>
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-primary">
                            {new Date(email.receivedAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">Received</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
