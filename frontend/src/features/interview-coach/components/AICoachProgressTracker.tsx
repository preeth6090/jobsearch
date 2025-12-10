import { Badge } from '@/components/ui/Badge';
import { TrendingUp, Target, Award, AlertCircle } from 'lucide-react';
import type { AICoachSession } from '@/types/ai';

interface AICoachProgressTrackerProps {
    session: AICoachSession;
}

export function AICoachProgressTracker({ session }: AICoachProgressTrackerProps) {
    const { questionsAsked, averageScore, weakAreas, status } = session;

    return (
        <div className="bg-card p-6 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-lg">Session Progress</h3>
                <Badge variant={status === 'active' ? 'default' : 'outline'}>
                    {status === 'active' ? 'In Progress' : 'Completed'}
                </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {/* Questions Asked */}
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-950/20 rounded-lg">
                        <Target className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">{questionsAsked}</p>
                        <p className="text-xs text-muted-foreground">Questions Asked</p>
                    </div>
                </div>

                {/* Average Score */}
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-100 dark:bg-green-950/20 rounded-lg">
                        <Award className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">
                            {averageScore.toFixed(1)}/10
                        </p>
                        <p className="text-xs text-muted-foreground">Average Score</p>
                    </div>
                </div>

                {/* Performance Trend */}
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold">
                            {averageScore >= 7 ? 'Strong' : averageScore >= 5 ? 'Good' : 'Fair'}
                        </p>
                        <p className="text-xs text-muted-foreground">Performance</p>
                    </div>
                </div>
            </div>

            {/* Weak Areas */}
            {weakAreas.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <AlertCircle className="w-4 h-4 text-yellow-600" />
                        <h4 className="font-medium text-sm">Areas Needing Focus</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {weakAreas.map((area, idx) => (
                            <Badge key={idx} variant="outline" className="bg-yellow-50 dark:bg-yellow-950/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-900">
                                {area}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
