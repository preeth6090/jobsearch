import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useTasks, useCompleteTask } from '../hooks/useTasks';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { Plus, Calendar, List, CheckCircle2, Circle, Clock, Sparkles } from 'lucide-react';
import { format } from 'date-fns';
import { AITaskRefinementModal } from '../components/AITaskRefinementModal';
import { Badge } from '@/components/ui/Badge';

export default function TasksPage() {
    const { data: tasks, isLoading, error } = useTasks();
    const completeTask = useCompleteTask();
    const [view, setView] = useState<'list' | 'calendar'>('list');
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [showAIRefine, setShowAIRefine] = useState(false);
    const [refineDescription, setRefineDescription] = useState('');

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Tasks" description="Loading tasks..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Tasks" />
                <AlertBanner variant="error" title="Error loading tasks">
                    {error instanceof Error ? error.message : 'Failed to load tasks'}
                </AlertBanner>
            </PageContainer>
        );
    }

    const filteredTasks = tasks?.filter((task) => {
        if (filter === 'all') return true;
        if (filter === 'pending') return task.status !== 'completed';
        return task.status === filter;
    });

    const pendingCount = tasks?.filter((t) => t.status === 'pending').length || 0;
    const completedCount = tasks?.filter((t) => t.status === 'completed').length || 0;

    const handleCompleteTask = async (taskId: string) => {
        try {
            await completeTask.mutateAsync(taskId);
        } catch (err) {
            console.error('Failed to complete task:', err);
        }
    };

    const handleAIRefineAccept = (refinedTask: any) => {
        console.log('Creating refined task:', refinedTask);
        // In real implementation, create the task via API
        setShowAIRefine(false);
    };

    return (
        <PageContainer>
            <PageHeader
                title="Tasks"
                description={`Manage your job search tasks • ${pendingCount} pending, ${completedCount} completed`}
                actions={
                    <div className="flex gap-2">
                        {/* View Toggle */}
                        <div className="flex gap-1 bg-muted p-1 rounded-lg">
                            <button
                                onClick={() => setView('list')}
                                className={`p-2 rounded ${view === 'list'
                                        ? 'bg-background shadow-sm'
                                        : 'hover:bg-background/50'
                                    }`}
                                title="List View"
                            >
                                <List className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setView('calendar')}
                                className={`p-2 rounded ${view === 'calendar'
                                        ? 'bg-background shadow-sm'
                                        : 'hover:bg-background/50'
                                    }`}
                                title="Calendar View"
                            >
                                <Calendar className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setRefineDescription('');
                                    setShowAIRefine(true);
                                }}
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                AI Task Assistant
                            </Button>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Add Task
                            </Button>
                        </div>
                    </div>
                }
            />

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg ${filter === 'all'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                >
                    All ({tasks?.length || 0})
                </button>
                <button
                    onClick={() => setFilter('pending')}
                    className={`px-4 py-2 rounded-lg ${filter === 'pending'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                >
                    Pending ({pendingCount})
                </button>
                <button
                    onClick={() => setFilter('completed')}
                    className={`px-4 py-2 rounded-lg ${filter === 'completed'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                >
                    Completed ({completedCount})
                </button>
            </div>

            {filteredTasks && filteredTasks.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-muted-foreground mb-4">No tasks found. Add your first one!</p>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Task
                    </Button>
                </div>
            ) : (
                <>
                    {view === 'list' && (
                        <div className="space-y-3">
                            {filteredTasks?.map((task) => {
                                const dueDate = new Date(task.dueDate);
                                const isOverdue = dueDate < new Date() && task.status === 'pending';
                                const isDueToday = format(dueDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

                                return (
                                    <div
                                        key={task.id}
                                        className={`p-4 bg-card rounded-lg border ${task.status === 'completed'
                                                ? 'border-border opacity-60'
                                                : isOverdue
                                                    ? 'border-red-500'
                                                    : isDueToday
                                                        ? 'border-yellow-500'
                                                        : 'border-border'
                                            } hover:shadow-md transition-shadow`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Checkbox */}
                                            <button
                                                onClick={() => task.status === 'pending' && handleCompleteTask(task.id)}
                                                className="mt-1"
                                                disabled={task.status === 'completed'}
                                            >
                                                {task.status === 'completed' ? (
                                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                ) : (
                                                    <Circle className="w-5 h-5 text-muted-foreground hover:text-primary" />
                                                )}
                                            </button>

                                            {/* Task Content */}
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <h3
                                                            className={`font-semibold ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''
                                                                }`}
                                                        >
                                                            {task.title}
                                                        </h3>
                                                        {task.aiGenerated && (
                                                            <Badge variant="default" className="text-xs flex items-center gap-1">
                                                                <Sparkles className="w-3 h-3" />
                                                                AI
                                                            </Badge>
                                                        )}
                                                    </div>

                                                    {/* Priority Badge */}
                                                    <span
                                                        className={`text-xs px-2 py-1 rounded-full ${task.priority === 'high'
                                                                ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
                                                                : task.priority === 'medium'
                                                                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200'
                                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
                                                            }`}
                                                    >
                                                        {task.priority}
                                                    </span>
                                                </div>

                                                {task.description && (
                                                    <p className="text-sm text-muted-foreground mb-2">{task.description}</p>
                                                )}

                                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                                                            {isDueToday ? 'Due today' : format(dueDate, 'MMM d, yyyy')}
                                                        </span>
                                                    </div>

                                                    {task.type && (
                                                        <span className="px-2 py-0.5 bg-muted rounded-full">
                                                            {task.type.replace('_', ' ')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {view === 'calendar' && (
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <p className="text-muted-foreground text-center">
                                Calendar view - Coming soon
                            </p>
                            <p className="text-sm text-muted-foreground text-center mt-2">
                                Will display tasks in a monthly calendar layout
                            </p>
                        </div>
                    )}
                </>
            )}

            {/* AI Task Refinement Modal */}
            {showAIRefine && (
                <AITaskRefinementModal
                    initialDescription={refineDescription}
                    onClose={() => setShowAIRefine(false)}
                    onAccept={handleAIRefineAccept}
                />
            )}
        </PageContainer>
    );
}
