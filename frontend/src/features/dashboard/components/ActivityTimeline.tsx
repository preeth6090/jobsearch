import { formatDate } from '@/lib/utils';
import type { ActivityItem } from '../types';

interface ActivityTimelineProps {
    activities: ActivityItem[];
}

export function ActivityTimeline({ activities }: ActivityTimelineProps) {
    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'application':
                return '📝';
            case 'interview':
                return '👔';
            case 'offer':
                return '🎉';
            case 'task':
                return '✅';
            case 'note':
                return '📌';
            default:
                return '•';
        }
    };

    return (
        <div className="space-y-4">
            {activities.map((activity, index) => (
                <div key={activity.id} className="relative flex gap-4">
                    {/* Timeline line */}
                    {index < activities.length - 1 && (
                        <div className="absolute left-4 top-8 h-full w-0.5 bg-border" />
                    )}

                    {/* Icon */}
                    <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg">
                        {getActivityIcon(activity.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        <p className="text-sm font-medium">{activity.title}</p>
                        {activity.description && (
                            <p className="text-sm text-muted-foreground">{activity.description}</p>
                        )}
                        <p className="mt-1 text-xs text-muted-foreground">
                            {formatDate(activity.timestamp)}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
