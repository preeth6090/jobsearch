import { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import type { Application } from '../types';
import type { AIStageExplanation } from '@/types/ai';

interface AIStageExplanationModalProps {
    application: Application;
    onClose: () => void;
}

export function AIStageExplanationModal({ application, onClose }: AIStageExplanationModalProps) {
    const [explanation, setExplanation] = useState<AIStageExplanation | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchExplanation = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Simulate API call - replace with actual implementation
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            const mockExplanation: AIStageExplanation = {
                currentStage: application.status,
                reasoning: `Based on the timeline of interactions and email correspondence, this application is currently in the "${application.status}" stage. The AI system analyzed your email history and detected key indicators such as scheduling communications, technical discussion topics, and recruiter responses.`,
                nextSteps: [
                    'Prepare for technical interview by reviewing key concepts',
                    'Send a follow-up email within 3 days if no response',
                    'Update your portfolio with recent projects',
                    'Research the company culture and recent news'
                ],
                estimatedTimeToNextStage: application.status === 'screening' 
                    ? '3-5 days' 
                    : application.status === 'interviewing'
                    ? '7-10 days'
                    : '2-3 weeks'
            };
            
            setExplanation(mockExplanation);
        } catch (err) {
            setError('Failed to get AI explanation. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useState(() => {
        fetchExplanation();
    });

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card rounded-xl shadow-2xl max-w-2xl w-full border border-border"
            >
                {/* Header */}
                <div className="p-6 border-b border-border flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">AI Stage Analysis</h3>
                            <p className="text-sm text-muted-foreground">
                                {application.companyName} - {application.position}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                            <p className="text-sm text-muted-foreground">
                                AI is analyzing your application stage...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                        </div>
                    )}

                    {explanation && !isLoading && (
                        <>
                            {/* Current Stage */}
                            <div>
                                <h4 className="font-semibold mb-2">Current Stage</h4>
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-sm capitalize font-medium">
                                        {explanation.currentStage}
                                    </p>
                                </div>
                            </div>

                            {/* AI Reasoning */}
                            <div>
                                <h4 className="font-semibold mb-2">AI Analysis</h4>
                                <p className="text-sm text-muted-foreground">
                                    {explanation.reasoning}
                                </p>
                            </div>

                            {/* Next Steps */}
                            <div>
                                <h4 className="font-semibold mb-2">Recommended Next Steps</h4>
                                <ul className="space-y-2">
                                    {explanation.nextSteps.map((step, idx) => (
                                        <li
                                            key={idx}
                                            className="flex items-start gap-2 text-sm text-muted-foreground"
                                        >
                                            <span className="flex-shrink-0 w-5 h-5 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                                                {idx + 1}
                                            </span>
                                            <span className="flex-1">{step}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Timeline Estimate */}
                            {explanation.estimatedTimeToNextStage && (
                                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                    <p className="text-sm">
                                        <span className="font-medium">Estimated time to next stage: </span>
                                        <span className="text-blue-600 dark:text-blue-400">
                                            {explanation.estimatedTimeToNextStage}
                                        </span>
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                    {explanation && (
                        <Button onClick={fetchExplanation} disabled={isLoading}>
                            Refresh Analysis
                        </Button>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
