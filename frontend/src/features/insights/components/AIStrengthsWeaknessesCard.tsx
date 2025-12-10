import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TrendingUp, TrendingDown, Sparkles, RefreshCw, Lightbulb } from 'lucide-react';
import type { AIStrengthsWeaknesses } from '@/types/ai';
import { motion } from 'framer-motion';

interface AIStrengthsWeaknessesCardProps {
    data: AIStrengthsWeaknesses;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export function AIStrengthsWeaknessesCard({
    data,
    onRefresh,
    isRefreshing = false,
}: AIStrengthsWeaknessesCardProps) {
    return (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-border bg-gradient-to-br from-primary/5 to-primary/10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">AI Analysis</h2>
                            <p className="text-sm text-muted-foreground">
                                Strengths & Areas for Improvement
                            </p>
                        </div>
                    </div>
                    {onRefresh && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onRefresh}
                            disabled={isRefreshing}
                        >
                            <RefreshCw
                                className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`}
                            />
                            Refresh
                        </Button>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                {/* Strengths */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                        <h3 className="font-semibold text-lg">Your Strengths</h3>
                        <span className="text-xs text-muted-foreground">
                            ({data.strengths.length})
                        </span>
                    </div>
                    <div className="space-y-3">
                        {data.strengths.map((strength, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg"
                            >
                                <div className="flex items-start gap-3">
                                    <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="font-medium text-green-900 dark:text-green-200 mb-2">
                                            {strength.area}
                                        </p>
                                        <p className="text-sm text-green-700 dark:text-green-300 mb-3">
                                            {strength.explanation}
                                        </p>
                                        {strength.examples && strength.examples.length > 0 && (
                                            <div className="space-y-1">
                                                <p className="text-xs font-medium text-green-800 dark:text-green-200">
                                                    Examples:
                                                </p>
                                                {strength.examples.map((example, exIdx) => (
                                                    <p
                                                        key={exIdx}
                                                        className="text-xs text-green-700 dark:text-green-300 pl-3 border-l-2 border-green-300 dark:border-green-700"
                                                    >
                                                        {example}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Weaknesses */}
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingDown className="w-5 h-5 text-orange-600" />
                        <h3 className="font-semibold text-lg">Areas to Improve</h3>
                        <span className="text-xs text-muted-foreground">
                            ({data.weaknesses.length})
                        </span>
                    </div>
                    <div className="space-y-3">
                        {data.weaknesses.map((weakness, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900 rounded-lg"
                            >
                                <div className="flex items-start gap-3">
                                    <TrendingDown className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="font-medium text-orange-900 dark:text-orange-200 mb-2">
                                            {weakness.area}
                                        </p>
                                        <p className="text-sm text-orange-700 dark:text-orange-300 mb-3">
                                            {weakness.explanation}
                                        </p>
                                        {weakness.improvementTips && weakness.improvementTips.length > 0 && (
                                            <div className="space-y-1">
                                                <p className="text-xs font-medium text-orange-800 dark:text-orange-200 flex items-center gap-1">
                                                    <Lightbulb className="w-3 h-3" />
                                                    How to improve:
                                                </p>
                                                {weakness.improvementTips.map((tip: string, tipIdx: number) => (
                                                    <p
                                                        key={tipIdx}
                                                        className="text-xs text-orange-700 dark:text-orange-300 pl-3 border-l-2 border-orange-300 dark:border-orange-700"
                                                    >
                                                        {tip}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Overall Summary */}
            {data.overallProfile && (
                <div className="p-6 border-t border-border bg-muted/30">
                    <div className="flex items-start gap-3">
                        <Badge variant="default">
                            <Sparkles className="w-3 h-3 mr-1" />
                            AI Summary
                        </Badge>
                    </div>
                    <p className="text-sm leading-relaxed mt-3 text-foreground/90">
                        {data.overallProfile}
                    </p>
                </div>
            )}
        </div>
    );
}
