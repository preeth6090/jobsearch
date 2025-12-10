import { Badge } from '@/components/ui/Badge';
import { CheckCircle, XCircle, Lightbulb, TrendingUp, Sparkles } from 'lucide-react';
import type { AICoachAnswerEvaluation } from '@/types/ai';
import { motion } from 'framer-motion';

interface AICoachEvaluationCardProps {
    evaluation: AICoachAnswerEvaluation;
}

export function AICoachEvaluationCard({ evaluation }: AICoachEvaluationCardProps) {
    const { score, strengths, weaknesses, suggestedImprovement } = evaluation;

    // Score color based on value
    const getScoreColor = (score: number) => {
        if (score >= 8) return 'text-green-600';
        if (score >= 6) return 'text-blue-600';
        if (score >= 4) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getScoreBgColor = (score: number) => {
        if (score >= 8) return 'bg-green-600';
        if (score >= 6) return 'bg-blue-600';
        if (score >= 4) return 'bg-yellow-600';
        return 'bg-red-600';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-lg border border-border overflow-hidden"
        >
            {/* Header with Score */}
            <div className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-b border-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Badge variant="default">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI Evaluation
                        </Badge>
                    </div>
                    <div className="text-right">
                        <div className={`text-4xl font-bold ${getScoreColor(score)}`}>
                            {score}/10
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {score >= 8
                                ? 'Excellent!'
                                : score >= 6
                                ? 'Good'
                                : score >= 4
                                ? 'Fair'
                                : 'Needs Work'}
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 w-full bg-muted rounded-full h-2">
                    <div
                        className={`h-2 rounded-full transition-all ${getScoreBgColor(score)}`}
                        style={{ width: `${score * 10}%` }}
                    />
                </div>
            </div>

            {/* Overall Feedback */}
            {/* {overallFeedback && (
                <div className="p-6 border-b border-border">
                    <p className="text-sm leading-relaxed text-foreground/90">
                        {overallFeedback}
                    </p>
                </div>
            )} */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                {/* Strengths */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <h3 className="font-semibold">Strengths</h3>
                        <span className="text-xs text-muted-foreground">
                            ({strengths.length})
                        </span>
                    </div>
                    <div className="space-y-2">
                        {strengths.length > 0 ? (
                            strengths.map((strength, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start gap-2 p-3 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-300 rounded-lg text-sm"
                                >
                                    <TrendingUp className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <span>{strength}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-muted-foreground italic">
                                No specific strengths noted
                            </p>
                        )}
                    </div>
                </div>

                {/* Weaknesses */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h3 className="font-semibold">Areas to Improve</h3>
                        <span className="text-xs text-muted-foreground">
                            ({weaknesses.length})
                        </span>
                    </div>
                    <div className="space-y-2">
                        {weaknesses.length > 0 ? (
                            weaknesses.map((weakness, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 rounded-lg text-sm"
                                >
                                    <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <span>{weakness}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-green-600 italic">
                                No major weaknesses identified!
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Suggested Improvement */}
            {suggestedImprovement && (
                <div className="p-6 border-t border-border bg-muted/30">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                            <Lightbulb className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-semibold mb-2">Suggested Improvement</h3>
                            <p className="text-sm leading-relaxed text-foreground/90">
                                {suggestedImprovement}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
}
