import { useState } from 'react';
import { X, Sparkles, Loader2, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/TextArea';
import { Badge } from '@/components/ui/Badge';
import { apiClient } from '@/lib/apiClient';

interface AITaskRefinementModalProps {
    initialDescription: string;
    onClose: () => void;
    onAccept: (refinedTask: {
        title: string;
        description: string;
        dueDate: string;
        priority: 'high' | 'medium' | 'low';
    }) => void;
}

export function AITaskRefinementModal({
    initialDescription,
    onClose,
    onAccept
}: AITaskRefinementModalProps) {
    const [description, setDescription] = useState(initialDescription);
    const [isRefining, setIsRefining] = useState(false);
    const [refinedTask, setRefinedTask] = useState<{
        refinedTitle: string;
        refinedDescription: string;
        suggestedDueDate: string;
        suggestedPriority: 'high' | 'medium' | 'low';
        reasoning: string;
    } | null>(null);

    const refineTask = async () => {
        setIsRefining(true);
        try {
            await apiClient.post<any>('/ai/tasks/refine', {
                taskDescription: description
            });
            
            // Mock response for now
            await new Promise(resolve => setTimeout(resolve, 1500));
            setRefinedTask({
                refinedTitle: 'Complete TechCorp Interview Preparation',
                refinedDescription: 'Prepare comprehensive materials for upcoming TechCorp technical interview:\n• Review system design patterns\n• Practice common algorithm questions\n• Research company tech stack\n• Prepare questions for interviewer',
                suggestedDueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
                suggestedPriority: 'high',
                reasoning: 'Set to high priority because interview is scheduled soon and adequate preparation is crucial for success. Broken down into actionable sub-tasks.'
            });
        } catch (err) {
            console.error('Failed to refine task:', err);
        } finally {
            setIsRefining(false);
        }
    };

    const handleAccept = () => {
        if (refinedTask) {
            onAccept({
                title: refinedTask.refinedTitle,
                description: refinedTask.refinedDescription,
                dueDate: refinedTask.suggestedDueDate,
                priority: refinedTask.suggestedPriority
            });
            onClose();
        }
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border"
            >
                {/* Header */}
                <div className="p-6 border-b border-border flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold">AI Task Refinement</h3>
                            <p className="text-sm text-muted-foreground">
                                Let AI help you create a better task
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
                    {/* Input */}
                    <div>
                        <label className="text-sm font-medium mb-2 block">
                            Task Description
                        </label>
                        <TextArea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe what you need to do..."
                            rows={4}
                            disabled={isRefining || !!refinedTask}
                        />
                    </div>

                    {/* Refine Button */}
                    {!refinedTask && (
                        <Button
                            onClick={refineTask}
                            disabled={isRefining || !description.trim()}
                            className="w-full"
                        >
                            {isRefining ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    AI is refining...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    Refine with AI
                                </>
                            )}
                        </Button>
                    )}

                    {/* Refined Task */}
                    {refinedTask && (
                        <div className="space-y-4 pt-4 border-t border-border">
                            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                                <Check className="w-4 h-4" />
                                <span className="text-sm font-medium">Task Refined Successfully</span>
                            </div>

                            {/* Title */}
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                    Refined Title
                                </label>
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm font-medium">{refinedTask.refinedTitle}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                    Refined Description
                                </label>
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm whitespace-pre-wrap">
                                        {refinedTask.refinedDescription}
                                    </p>
                                </div>
                            </div>

                            {/* Metadata */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                        Suggested Due Date
                                    </label>
                                    <div className="p-2 bg-muted rounded-lg">
                                        <p className="text-sm">
                                            {new Date(refinedTask.suggestedDueDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                                        Suggested Priority
                                    </label>
                                    <div className="p-2 bg-muted rounded-lg">
                                        <Badge variant={getPriorityColor(refinedTask.suggestedPriority)}>
                                            {refinedTask.suggestedPriority}
                                        </Badge>
                                    </div>
                                </div>
                            </div>

                            {/* AI Reasoning */}
                            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                <p className="text-xs font-medium mb-1">AI Reasoning</p>
                                <p className="text-sm text-muted-foreground">
                                    {refinedTask.reasoning}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <Button variant="outline" onClick={() => setRefinedTask(null)} className="flex-1">
                                    Refine Again
                                </Button>
                                <Button onClick={handleAccept} className="flex-1">
                                    Accept & Create Task
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {!refinedTask && (
                    <div className="p-6 border-t border-border flex justify-end">
                        <Button variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
