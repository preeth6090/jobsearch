import { useState } from 'react';
import { Sparkles, Calendar, ChevronRight, RefreshCw, ThumbsUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/data-display/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';

interface NextDayPlanData {
    date: string;
    priorityTasks: Array<{
        taskId: string;
        title: string;
        priority: 'high' | 'medium' | 'low';
        reason: string;
        estimatedDuration?: string;
    }>;
    upcomingInterviews: Array<{
        applicationId: string;
        companyName: string;
        interviewType: string;
        dateTime: string;
        prepSuggestions: string[];
    }>;
    followUps: Array<{
        applicationId: string;
        companyName: string;
        action: string;
        reason: string;
    }>;
}

export function AINextDayPlanCard() {
    const [isLoading, setIsLoading] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const [plan, _setPlan] = useState<NextDayPlanData | null>({
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        priorityTasks: [
            {
                taskId: '1',
                title: 'Prepare for TechCorp technical interview',
                priority: 'high',
                reason: 'Interview scheduled in 2 days - system design focus',
                estimatedDuration: '2-3 hours'
            },
            {
                taskId: '2',
                title: 'Follow up with DataSystems recruiter',
                priority: 'high',
                reason: 'No response for 5 days after phone screen',
                estimatedDuration: '15 minutes'
            },
            {
                taskId: '3',
                title: 'Update resume with recent project',
                priority: 'medium',
                reason: 'Align with CloudTech job requirements',
                estimatedDuration: '1 hour'
            }
        ],
        upcomingInterviews: [
            {
                applicationId: '1',
                companyName: 'TechCorp',
                interviewType: 'Technical Round',
                dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
                prepSuggestions: [
                    'Review system design patterns',
                    'Practice scaling scenarios',
                    'Prepare questions about their tech stack'
                ]
            }
        ],
        followUps: [
            {
                applicationId: '2',
                companyName: 'DataSystems',
                action: 'Send follow-up email',
                reason: 'Phone screen was 5 days ago'
            }
        ]
    });

    const regeneratePlan = async () => {
        setIsLoading(true);
        setAccepted(false);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);
    };

    const acceptPlan = () => {
        setAccepted(true);
        // In real implementation, create tasks from the plan
    };

    const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
        switch (priority) {
            case 'high':
                return 'destructive';
            case 'medium':
                return 'warning';
            case 'low':
                return 'default';
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        Tomorrow's AI Plan
                    </CardTitle>
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={regeneratePlan}
                            disabled={isLoading || accepted}
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                            Regenerate
                        </Button>
                        {plan && !accepted && (
                            <Button size="sm" onClick={acceptPlan}>
                                <ThumbsUp className="w-4 h-4 mr-2" />
                                Accept Plan
                            </Button>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <AnimatePresence mode="wait">
                    {plan && (
                        <motion.div
                            key="plan"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-4"
                        >
                            {/* Accepted Status */}
                            {accepted && (
                                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                                    <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-2">
                                        <ThumbsUp className="w-4 h-4" />
                                        Plan accepted! Tasks have been added to your list.
                                    </p>
                                </div>
                            )}

                            {/* Priority Tasks */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    <h4 className="text-sm font-semibold">Priority Tasks</h4>
                                    <span className="text-xs text-muted-foreground">
                                        ({plan.priorityTasks.length})
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    {plan.priorityTasks.map((task, idx) => (
                                        <div
                                            key={task.taskId}
                                            className="p-3 bg-background rounded-lg border border-border"
                                        >
                                            <div className="flex items-start gap-3 mb-2">
                                                <span className="flex-shrink-0 w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                                                    {idx + 1}
                                                </span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h5 className="text-sm font-medium">{task.title}</h5>
                                                        <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                                                            {task.priority}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mb-1">
                                                        {task.reason}
                                                    </p>
                                                    {task.estimatedDuration && (
                                                        <p className="text-xs text-muted-foreground">
                                                            Est. time: {task.estimatedDuration}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Upcoming Interviews */}
                            {plan.upcomingInterviews.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold mb-3">Upcoming Interviews</h4>
                                    <div className="space-y-3">
                                        {plan.upcomingInterviews.map((interview) => (
                                            <div
                                                key={interview.applicationId}
                                                className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg"
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <div>
                                                        <h5 className="text-sm font-medium">
                                                            {interview.companyName}
                                                        </h5>
                                                        <p className="text-xs text-muted-foreground">
                                                            {interview.interviewType}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(interview.dateTime).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="space-y-1 mt-2">
                                                    <p className="text-xs font-medium">Prep Suggestions:</p>
                                                    {interview.prepSuggestions.map((suggestion, idx) => (
                                                        <p key={idx} className="text-xs text-muted-foreground pl-3">
                                                            • {suggestion}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Follow-ups */}
                            {plan.followUps.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold mb-3">Recommended Follow-ups</h4>
                                    <div className="space-y-2">
                                        {plan.followUps.map((followUp) => (
                                            <div
                                                key={followUp.applicationId}
                                                className="flex items-center gap-2 p-2 bg-background rounded-lg"
                                            >
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium">{followUp.companyName}</p>
                                                    <p className="text-xs text-muted-foreground">{followUp.reason}</p>
                                                </div>
                                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </CardContent>
        </Card>
    );
}
