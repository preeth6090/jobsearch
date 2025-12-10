import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Target, CheckCircle, Calendar, TrendingUp, Sparkles, Clock, BookOpen } from 'lucide-react';
import type { AIImprovementPlan } from '@/types/ai';

interface AIImprovementPlanCardProps {
    plan: AIImprovementPlan;
    onAccept?: () => void;
    onRegenerate?: () => void;
}

export function AIImprovementPlanCard({ plan, onAccept, onRegenerate }: AIImprovementPlanCardProps) {
    return (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Target className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">AI-Generated Improvement Plan</h2>
                            <p className="text-sm text-muted-foreground">
                                Personalized roadmap to boost your job search success
                            </p>
                        </div>
                    </div>
                    <Badge variant="default">
                        <Sparkles className="w-3 h-3 mr-1" />
                        AI
                    </Badge>
                </div>
            </div>

            {/* Weekly Goals */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-lg">This Week's Goals</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {plan.weeklyGoals.map((goal, idx) => (
                        <div
                            key={idx}
                            className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg flex items-start gap-3"
                        >
                            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-blue-900 dark:text-blue-200">{goal}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Topics to Focus On */}
            <div className="p-6 border-b border-border">
                <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold text-lg">Topics to Focus On</h3>
                </div>
                <div className="space-y-4">
                    {plan.topicsToFocus.map((topic, idx) => (
                        <div
                            key={idx}
                            className="p-4 bg-muted rounded-lg border border-border"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                    <h4 className="font-medium mb-1">{topic.topic}</h4>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Target className="w-3 h-3" />
                                            Priority: {topic.priority}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {topic.estimatedTime}
                                        </span>
                                    </div>
                                </div>
                                <Badge
                                    variant={
                                        topic.priority === 'High'
                                            ? 'default'
                                            : 'outline'
                                    }
                                    className={
                                        topic.priority === 'High'
                                            ? 'bg-red-600 text-white'
                                            : topic.priority === 'Medium'
                                            ? 'bg-yellow-600 text-white'
                                            : ''
                                    }
                                >
                                    {topic.priority}
                                </Badge>
                            </div>
                            {topic.resources && topic.resources.length > 0 && (
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-muted-foreground">
                                        Recommended Resources:
                                    </p>
                                    <ul className="text-xs space-y-1 pl-4">
                                        {topic.resources.map((resource, resIdx) => (
                                            <li
                                                key={resIdx}
                                                className="text-muted-foreground list-disc"
                                            >
                                                {resource}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Practice Schedule */}
            {plan.practiceSchedule && (
                <div className="p-6 border-b border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-5 h-5 text-green-600" />
                        <h3 className="font-semibold text-lg">Suggested Practice Schedule</h3>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg">
                        <div className="text-sm text-green-900 dark:text-green-200 space-y-2">
                            <p><strong>Questions per day:</strong> {plan.practiceSchedule.questionsPerDay}</p>
                            <p><strong>Session duration:</strong> {plan.practiceSchedule.recommendedSessionDuration}</p>
                            <p><strong>Focus areas:</strong> {plan.practiceSchedule.focusAreas.join(', ')}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Milestones */}
            {plan.milestones && plan.milestones.length > 0 && (
                <div className="p-6 border-b border-border">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-purple-600" />
                        <h3 className="font-semibold text-lg">Key Milestones</h3>
                    </div>
                    <div className="space-y-3">
                        {plan.milestones.map((milestone, idx) => (
                            <div
                                key={idx}
                                className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900 rounded-lg"
                            >
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold">
                                    {idx + 1}
                                </div>
                                <div className="flex-1 text-sm text-purple-900 dark:text-purple-200">
                                    <p className="font-medium mb-1">{milestone.title}</p>
                                    <p className="text-xs opacity-75 mb-2">Target: {milestone.targetDate}</p>
                                    <ul className="space-y-1 text-xs">
                                        {milestone.criteria.map((criterion: string, cIdx: number) => (
                                            <li key={cIdx}>• {criterion}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="p-6 flex gap-3">
                {onRegenerate && (
                    <Button variant="outline" onClick={onRegenerate} className="flex-1">
                        <Sparkles className="w-4 h-4 mr-2" />
                        Regenerate Plan
                    </Button>
                )}
                {onAccept && (
                    <Button onClick={onAccept} className="flex-1">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Accept & Track Progress
                    </Button>
                )}
            </div>
        </div>
    );
}
