import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Application } from '../types';
import { ApplicationDetailModal } from './ApplicationDetailModal';

interface KanbanColumn {
    id: Application['status'];
    title: string;
    applications: Application[];
}

interface KanbanBoardProps {
    applications: Application[];
}

const STATUS_COLUMNS: Array<{ id: Application['status']; title: string; color: string }> = [
    { id: 'saved', title: 'Saved', color: 'bg-gray-100 dark:bg-gray-800' },
    { id: 'applied', title: 'Applied', color: 'bg-blue-100 dark:bg-blue-900' },
    { id: 'screening', title: 'Screening', color: 'bg-yellow-100 dark:bg-yellow-900' },
    { id: 'interviewing', title: 'Interviewing', color: 'bg-purple-100 dark:bg-purple-900' },
    { id: 'offer', title: 'Offer', color: 'bg-green-100 dark:bg-green-900' },
    { id: 'rejected', title: 'Rejected', color: 'bg-red-100 dark:bg-red-900' },
];

export function KanbanBoard({ applications }: KanbanBoardProps) {
    const [_columns] = useState<KanbanColumn[]>(() => {
        return STATUS_COLUMNS.map((col) => ({
            id: col.id,
            title: col.title,
            applications: applications.filter((app) => app.status === col.id),
        }));
    });
    const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

    return (
        <div className="flex gap-4 overflow-x-auto pb-4">
            {STATUS_COLUMNS.map((column) => {
                const columnApps = applications.filter((app) => app.status === column.id);

                return (
                    <div
                        key={column.id}
                        className="flex-shrink-0 w-80"
                    >
                        {/* Column Header */}
                        <div className={`${column.color} rounded-t-lg p-3 border-b border-border`}>
                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold">{column.title}</h3>
                                <span className="text-sm text-muted-foreground">
                                    {columnApps.length}
                                </span>
                            </div>
                        </div>

                        {/* Column Cards */}
                        <div className="bg-muted/30 rounded-b-lg p-3 min-h-[500px] space-y-3">
                            {columnApps.map((app) => (
                                <div
                                    key={app.id}
                                    onClick={() => setSelectedApplication(app)}
                                    className="bg-card p-4 rounded-lg border border-border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                >
                                    {/* AI Badge */}
                                    {app.source === 'email' && (
                                        <div className="flex items-center gap-1 text-xs text-primary mb-2">
                                            <Sparkles className="w-3 h-3" />
                                            <span>AI Auto-Updated</span>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-semibold text-sm">{app.position}</h4>
                                        {app.priority && (
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full ${app.priority === 'high'
                                                        ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'
                                                        : app.priority === 'medium'
                                                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200'
                                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200'
                                                    }`}
                                            >
                                                {app.priority}
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-sm text-muted-foreground font-medium mb-1">
                                        {app.companyName}
                                    </p>

                                    <p className="text-xs text-muted-foreground mb-2">
                                        {app.location}
                                    </p>

                                    {app.salary && (
                                        <p className="text-xs text-muted-foreground mb-3">
                                            {app.salary}
                                        </p>
                                    )}

                                    {/* Tags */}
                                    <div className="flex flex-wrap gap-1">
                                        {app.tags.slice(0, 3).map((tag, idx) => (
                                            <span
                                                key={idx}
                                                className="text-xs px-2 py-0.5 bg-muted rounded-full"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                        {app.tags.length > 3 && (
                                            <span className="text-xs text-muted-foreground">
                                                +{app.tags.length - 3}
                                            </span>
                                        )}
                                    </div>

                                    {/* Date */}
                                    {app.appliedDate && (
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Applied: {new Date(app.appliedDate).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                            ))}

                            {columnApps.length === 0 && (
                                <p className="text-sm text-muted-foreground text-center py-8">
                                    No applications
                                </p>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Application Detail Modal */}
            {selectedApplication && (
                <ApplicationDetailModal
                    application={selectedApplication}
                    onClose={() => setSelectedApplication(null)}
                />
            )}
        </div>
    );
}