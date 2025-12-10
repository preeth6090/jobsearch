import { Badge } from '@/components/ui/Badge';
import { TrendingUp, TrendingDown, Target, Lightbulb, Sparkles } from 'lucide-react';
import type { AIJDParseResponse } from '@/types/ai';

interface AIGapAnalysisProps {
    analysis: AIJDParseResponse;
}

export function AIGapAnalysis({ analysis }: AIGapAnalysisProps) {
    const { gapAnalysis } = analysis;

    return (
        <div className="space-y-4">
            {/* Critical Gaps */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingDown className="w-5 h-5 text-red-600" />
                    <h3 className="font-semibold text-lg">Critical Gaps</h3>
                    <Badge variant="default">
                        <Sparkles className="w-3 h-3 mr-1" />
                        AI Analysis
                    </Badge>
                </div>
                <div className="space-y-3">
                    {gapAnalysis.criticalGaps.map((gap, idx) => (
                        <div
                            key={idx}
                            className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg"
                        >
                            <div className="flex items-start gap-3">
                                <Target className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <p className="font-medium text-red-900 dark:text-red-200 mb-2">
                                        {gap.skill}
                                    </p>
                                    <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                                        {gap.reason}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-red-800 dark:text-red-200">
                                            Priority:
                                        </span>
                                        <Badge
                                            variant="default"
                                            className="bg-red-600 text-white text-xs"
                                        >
                                            {gap.priority}
                                        </Badge>
                                        {gap.estimatedLearningTime && (
                                            <>
                                                <span className="text-xs text-red-600">•</span>
                                                <span className="text-xs text-red-700 dark:text-red-300">
                                                    ~{gap.estimatedLearningTime} to learn
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Strengths */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-lg">Your Strengths</h3>
                </div>
                <div className="space-y-3">
                    {gapAnalysis.strengths.map((strength, idx) => (
                        <div
                            key={idx}
                            className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg"
                        >
                            <div className="flex items-start gap-3">
                                <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <p className="font-medium text-green-900 dark:text-green-200 mb-2">
                                        {strength.skill}
                                    </p>
                                    <p className="text-sm text-green-700 dark:text-green-300">
                                        {strength.reason}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recommendations */}
            <div className="bg-card p-6 rounded-lg border border-border">
                <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-lg">AI Recommendations</h3>
                </div>
                <div className="space-y-3">
                    {gapAnalysis.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-bold text-primary">{idx + 1}</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm">{rec}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Overall Assessment */}
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-6 rounded-lg border border-primary/20">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Overall Assessment
                </h3>
                <p className="text-sm leading-relaxed text-foreground/90">
                    {gapAnalysis.overallAssessment}
                </p>
            </div>
        </div>
    );
}
