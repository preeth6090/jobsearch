import { Badge } from '@/components/ui/Badge';
import { TrendingUp, ExternalLink, Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { AITrendingTopic } from '@/types/ai';

interface AITrendingTopicsCardProps {
    topics: AITrendingTopic[];
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export function AITrendingTopicsCard({
    topics,
    onRefresh,
    isRefreshing = false,
}: AITrendingTopicsCardProps) {
    return (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">Trending in Tech</h2>
                            <p className="text-sm text-muted-foreground">
                                Latest industry trends and hot topics
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="default">
                            <Sparkles className="w-3 h-3 mr-1" />
                            Web Search
                        </Badge>
                        {onRefresh && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={onRefresh}
                                disabled={isRefreshing}
                            >
                                <RefreshCw
                                    className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                                />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Topics List */}
            <div className="p-6 space-y-4">
                {topics.map((topic, idx) => (
                    <div
                        key={idx}
                        className="p-4 bg-muted/50 rounded-lg border border-border hover:border-primary/50 transition-colors"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <h3 className="font-semibold">{topic.topic}</h3>
                                    <Badge
                                        variant="outline"
                                        className={
                                            topic.trend === 'rising'
                                                ? 'bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900'
                                                : topic.trend === 'hot'
                                                ? 'bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900'
                                                : 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900'
                                        }
                                    >
                                        <TrendingUp className="w-3 h-3 mr-1" />
                                        {topic.trend.charAt(0).toUpperCase() + topic.trend.slice(1)}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3">
                                    {topic.description}
                                </p>

                                {/* Relevance Score */}
                                <div className="flex items-center gap-3">
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between text-xs mb-1">
                                            <span className="text-muted-foreground">
                                                Relevance to your profile
                                            </span>
                                            <span className="font-medium">
                                                {topic.relevanceScore}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all ${
                                                    topic.relevanceScore >= 80
                                                        ? 'bg-green-600'
                                                        : topic.relevanceScore >= 60
                                                        ? 'bg-blue-600'
                                                        : 'bg-yellow-600'
                                                }`}
                                                style={{ width: `${topic.relevanceScore}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Why it matters */}
                                {topic.whyItMatters && (
                                    <div className="mt-3 p-3 bg-primary/5 rounded border border-primary/20">
                                        <p className="text-xs font-medium text-primary mb-1">
                                            Why it matters:
                                        </p>
                                        <p className="text-xs text-foreground/80">
                                            {topic.whyItMatters}
                                        </p>
                                    </div>
                                )}

                                {/* Related Skills */}
                                {topic.practiceQuestionSuggestions && topic.practiceQuestionSuggestions.length > 0 && (
                                    <div className="mt-3">
                                        <p className="text-xs font-medium mb-2">Practice Questions:</p>
                                        <div className="space-y-1">
                                            {topic.practiceQuestionSuggestions.slice(0, 3).map((question: string, qIdx: number) => (
                                                <p key={qIdx} className="text-sm text-muted-foreground">• {question}</p>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Source Link */}
                            {topic.sourceUrl && (
                                <a
                                    href={topic.sourceUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-shrink-0 p-2 hover:bg-muted rounded-lg transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary" />
                                </a>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
