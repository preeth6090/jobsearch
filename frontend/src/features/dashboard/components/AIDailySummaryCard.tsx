import { useState } from 'react';
import { Sparkles, RefreshCw, Check, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/data-display/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { motion, AnimatePresence } from 'framer-motion';

interface AIDailySummaryData {
    date: string;
    newEmails: number;
    stageChanges: Array<{
        applicationId: string;
        companyName: string;
        oldStage: string;
        newStage: string;
    }>;
    completedTasks: number;
    pendingTasks: number;
    summary: string;
    highlights: string[];
}

export function AIDailySummaryCard() {
    const [isLoading, setIsLoading] = useState(false);
    const [summary, _setSummary] = useState<AIDailySummaryData | null>({
        date: new Date().toISOString(),
        newEmails: 12,
        stageChanges: [
            {
                applicationId: '1',
                companyName: 'TechCorp',
                oldStage: 'applied',
                newStage: 'screening'
            },
            {
                applicationId: '2',
                companyName: 'DataSystems',
                oldStage: 'screening',
                newStage: 'interviewing'
            }
        ],
        completedTasks: 5,
        pendingTasks: 8,
        summary: "Today has been productive! You've made significant progress with 2 applications moving forward in the pipeline. Your interview preparation is on track, and you've completed all critical follow-ups.",
        highlights: [
            'TechCorp moved you to screening stage',
            'Completed 5 interview prep tasks',
            'Received 3 new job opportunities',
            'Follow-up emails sent to 2 companies'
        ]
    });

    const regenerateSummary = async () => {
        setIsLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Today's AI Summary
                    </CardTitle>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={regenerateSummary}
                        disabled={isLoading}
                    >
                        <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <AnimatePresence mode="wait">
                    {summary && (
                        <motion.div
                            key="summary"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-4"
                        >
                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div className="p-3 bg-blue-500/10 rounded-lg">
                                    <p className="text-xs text-muted-foreground">New Emails</p>
                                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                        {summary.newEmails}
                                    </p>
                                </div>
                                <div className="p-3 bg-green-500/10 rounded-lg">
                                    <p className="text-xs text-muted-foreground">Stage Changes</p>
                                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {summary.stageChanges.length}
                                    </p>
                                </div>
                                <div className="p-3 bg-purple-500/10 rounded-lg">
                                    <p className="text-xs text-muted-foreground">Tasks Done</p>
                                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                        {summary.completedTasks}
                                    </p>
                                </div>
                                <div className="p-3 bg-amber-500/10 rounded-lg">
                                    <p className="text-xs text-muted-foreground">Pending</p>
                                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                        {summary.pendingTasks}
                                    </p>
                                </div>
                            </div>

                            {/* AI Summary Text */}
                            <div className="p-4 bg-muted rounded-lg">
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {summary.summary}
                                </p>
                            </div>

                            {/* Highlights */}
                            <div>
                                <h4 className="text-sm font-semibold mb-2">Key Highlights</h4>
                                <div className="space-y-2">
                                    {summary.highlights.map((highlight, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-start gap-2 text-sm"
                                        >
                                            <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-muted-foreground">{highlight}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Stage Changes */}
                            {summary.stageChanges.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold mb-2">Application Updates</h4>
                                    <div className="space-y-2">
                                        {summary.stageChanges.map((change, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center gap-2 p-2 bg-background rounded-lg text-sm"
                                            >
                                                <span className="font-medium">{change.companyName}</span>
                                                <ChevronRight className="w-3 h-3 text-muted-foreground" />
                                                <Badge variant="outline" className="text-xs capitalize">
                                                    {change.newStage}
                                                </Badge>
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
