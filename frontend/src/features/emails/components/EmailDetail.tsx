import { Star, Trash2, Reply, X, Sparkles, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Email } from '../api/emailsApi';
import { format } from 'date-fns';
import { useState } from 'react';
import { useAnalyzeEmail, useGenerateReply } from '../hooks/useEmails';
import { Skeleton } from '@/components/feedback/Skeleton';
import { EmailInsightsPanel } from './EmailInsightsPanel';

interface EmailDetailProps {
    email: Email;
    onClose: () => void;
    onStar: () => void;
    onDelete: () => void;
}

export function EmailDetail({ email, onClose, onStar, onDelete }: EmailDetailProps) {
    const [showAnalysis, setShowAnalysis] = useState(false);
    const [showReplyGenerator, setShowReplyGenerator] = useState(false);
    const analyzeEmail = useAnalyzeEmail();
    const generateReply = useGenerateReply();

    const handleAnalyze = async () => {
        try {
            await analyzeEmail.mutateAsync(email.id);
            setShowAnalysis(true);
        } catch (error) {
            console.error('Failed to analyze email:', error);
        }
    };

    const handleGenerateReply = async (tone: 'professional' | 'friendly' | 'formal') => {
        try {
            await generateReply.mutateAsync({ emailId: email.id, tone });
            setShowReplyGenerator(true);
        } catch (error) {
            console.error('Failed to generate reply:', error);
        }
    };

    const getSentimentColor = (sentiment?: string) => {
        const colors: Record<string, string> = {
            positive: 'text-green-600 dark:text-green-400',
            neutral: 'text-gray-600 dark:text-gray-400',
            negative: 'text-red-600 dark:text-red-400',
        };
        return colors[sentiment || ''] || 'text-gray-600';
    };

    return (
        <div className="bg-card border border-border rounded-lg overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100vh - 200px)' }}>
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                    <h3 className="font-semibold">Email Details</h3>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={onStar}>
                        <Star className={`w-4 h-4 ${email.isStarred ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onDelete}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Email Content */}
            <div className="flex-1 overflow-y-auto p-6">
                {/* Subject */}
                <h2 className="text-2xl font-bold mb-4">{email.subject}</h2>

                {/* Metadata */}
                <div className="space-y-2 mb-6 text-sm">
                    <div className="flex items-start gap-2">
                        <span className="font-medium text-muted-foreground w-16">From:</span>
                        <span>{email.from}</span>
                    </div>
                    {email.to && (
                        <div className="flex items-start gap-2">
                            <span className="font-medium text-muted-foreground w-16">To:</span>
                            <span>{email.to}</span>
                        </div>
                    )}
                    <div className="flex items-start gap-2">
                        <span className="font-medium text-muted-foreground w-16">Date:</span>
                        <span>{format(new Date(email.receivedAt), 'PPpp')}</span>
                    </div>
                    {email.hasAttachment && (
                        <div className="flex items-start gap-2">
                            <span className="font-medium text-muted-foreground w-16">
                                <Paperclip className="w-4 h-4 inline mr-1" />
                                Attachments
                            </span>
                            <span>Has attachments</span>
                        </div>
                    )}
                </div>

                {/* Labels/Tags */}
                <div className="flex gap-2 mb-6 flex-wrap">
                    {email.category && (
                        <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                            {email.category.replace('_', ' ').toUpperCase()}
                        </span>
                    )}
                    {email.jobRelated && (
                        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            Job-Related
                        </span>
                    )}
                    {email.sentiment && (
                        <span className={`text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 ${getSentimentColor(email.sentiment)}`}>
                            {email.sentiment.toUpperCase()}
                        </span>
                    )}
                    {email.priority === 'high' && (
                        <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                            HIGH PRIORITY
                        </span>
                    )}
                    {email.labels?.map((label) => (
                        <span key={label} className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400">
                            {label}
                        </span>
                    ))}
                </div>

                {/* Email Body */}
                <div 
                    className="prose dark:prose-invert max-w-none mb-6"
                    dangerouslySetInnerHTML={{ __html: email.body || email.snippet || '' }}
                />

                {/* AI Insights Panel */}
                {email.jobRelated && (
                    <div className="mb-6">
                        <EmailInsightsPanel email={email} />
                    </div>
                )}

                {/* AI Analysis Section */}
                {showAnalysis && analyzeEmail.data && (
                    <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-5 h-5 text-primary" />
                            <h4 className="font-semibold">AI Analysis</h4>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div>
                                <span className="font-medium">Category:</span>{' '}
                                <span className="text-muted-foreground">{analyzeEmail.data.category}</span>
                            </div>
                            <div>
                                <span className="font-medium">Sentiment:</span>{' '}
                                <span className={getSentimentColor(analyzeEmail.data.sentiment)}>
                                    {analyzeEmail.data.sentiment}
                                </span>
                            </div>
                            <div>
                                <span className="font-medium">Urgency:</span>{' '}
                                <span className="text-muted-foreground">{analyzeEmail.data.urgency}</span>
                            </div>
                            {analyzeEmail.data.keyPoints && analyzeEmail.data.keyPoints.length > 0 && (
                                <div>
                                    <span className="font-medium">Key Points:</span>
                                    <ul className="list-disc list-inside mt-1 text-muted-foreground">
                                        {analyzeEmail.data.keyPoints.map((point: string, idx: number) => (
                                            <li key={idx}>{point}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {analyzeEmail.data.suggestedReply && (
                                <div>
                                    <span className="font-medium">Suggested Reply:</span>
                                    <p className="mt-1 text-muted-foreground italic">{analyzeEmail.data.suggestedReply}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {analyzeEmail.isPending && (
                    <div className="mt-6">
                        <Skeleton className="h-32" />
                    </div>
                )}

                {/* Generated Reply Section */}
                {showReplyGenerator && generateReply.data && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Reply className="w-5 h-5 text-green-600 dark:text-green-400" />
                            <h4 className="font-semibold">Generated Reply</h4>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{generateReply.data.body}</p>
                        <Button size="sm" variant="outline">
                            Use This Reply
                        </Button>
                    </div>
                )}

                {generateReply.isPending && (
                    <div className="mt-6">
                        <Skeleton className="h-24" />
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-border bg-muted/30 flex gap-2 flex-wrap">
                <Button variant="primary" size="sm">
                    <Reply className="w-4 h-4 mr-2" />
                    Reply
                </Button>
                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleAnalyze}
                    disabled={analyzeEmail.isPending}
                >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {analyzeEmail.isPending ? 'Analyzing...' : 'Analyze'}
                </Button>
                <div className="relative group">
                    <Button variant="outline" size="sm">
                        <Reply className="w-4 h-4 mr-2" />
                        Generate Reply
                    </Button>
                    <div className="absolute bottom-full mb-2 left-0 hidden group-hover:block bg-popover border border-border rounded-lg shadow-lg p-2 z-10">
                        <div className="flex flex-col gap-1">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleGenerateReply('professional')}
                                disabled={generateReply.isPending}
                                className="justify-start"
                            >
                                Professional
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleGenerateReply('friendly')}
                                disabled={generateReply.isPending}
                                className="justify-start"
                            >
                                Friendly
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleGenerateReply('formal')}
                                disabled={generateReply.isPending}
                                className="justify-start"
                            >
                                Formal
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
