import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useApplications } from '../hooks/useApplications';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { KanbanBoard } from '../components/KanbanBoard';
import { Plus, LayoutGrid, LayoutList } from 'lucide-react';

export default function ApplicationsPage() {
    const { data: applications, isLoading, error } = useApplications();
    const [view, setView] = useState<'kanban' | 'grid'>('kanban');

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Applications" description="Loading applications..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Applications" />
                <AlertBanner variant="error" title="Error loading applications">
                    {error instanceof Error ? error.message : 'Failed to load applications'}
                </AlertBanner>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Applications"
                description={`Track and manage your job applications pipeline • ${applications?.length || 0} total`}
                actions={
                    <div className="flex gap-2">
                        {/* View Toggle  */}
                        <div className="flex gap-1 bg-muted p-1 rounded-lg">
                            <button
                                onClick={() => setView('kanban')}
                                className={`p-2 rounded ${view === 'kanban'
                                        ? 'bg-background shadow-sm'
                                        : 'hover:bg-background/50'
                                    }`}
                            >
                                <LayoutList className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setView('grid')}
                                className={`p-2 rounded ${view === 'grid'
                                        ? 'bg-background shadow-sm'
                                        : 'hover:bg-background/50'
                                    }`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                        </div>

                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Application
                        </Button>
                    </div>
                }
            />

            {applications && applications.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-muted-foreground mb-4">No applications yet. Add your first one!</p>
                    <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Application
                    </Button>
                </div>
            ) : (
                <>
                    {view === 'kanban' && applications && (
                        <KanbanBoard applications={applications} />
                    )}

                    {view === 'grid' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {applications?.map((app) => (
                                <div
                                    key={app.id}
                                    className="p-4 bg-card rounded-lg border border-border hover:shadow-md transition-shadow"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold">{app.position}</h3>
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full ${app.status === 'offer'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                    : app.status === 'interviewing'
                                                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                                        : app.status === 'applied'
                                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                                                }`}
                                        >
                                            {app.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">{app.companyName}</p>
                                    <p className="text-xs text-muted-foreground">{app.location}</p>
                                    {app.salary && (
                                        <p className="text-xs text-muted-foreground mt-1">{app.salary}</p>
                                    )}
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {app.tags.slice(0, 3).map((tag, idx) => (
                                            <span
                                                key={idx}
                                                className="text-xs px-2 py-0.5 bg-muted rounded-full"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </PageContainer>
    );
}
