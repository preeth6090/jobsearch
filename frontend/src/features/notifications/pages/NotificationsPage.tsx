import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useNotifications, useMarkAsRead, useDeleteNotification, useClearAllNotifications } from '../hooks/useNotifications';
import { Skeleton } from '@/components/feedback/Skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Bell, Check, Trash2, AlertCircle, Calendar, CheckCircle, Gift } from 'lucide-react';
import { formatDistance } from 'date-fns';
import { Link } from '@tanstack/react-router';

export default function NotificationsPage() {
    const { data: notifications, isLoading } = useNotifications();
    const markAsRead = useMarkAsRead();
    const deleteNotification = useDeleteNotification();
    const clearAll = useClearAllNotifications();
    const [filterType, setFilterType] = useState<'all' | 'unread' | 'application' | 'task' | 'interview'>('all');

    const filteredNotifications = notifications?.filter(n => {
        if (filterType === 'all') return true;
        if (filterType === 'unread') return !n.isRead;
        return n.type === filterType;
    });

    const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'application':
                return <AlertCircle className="w-5 h-5" />;
            case 'interview':
                return <Calendar className="w-5 h-5" />;
            case 'task':
                return <CheckCircle className="w-5 h-5" />;
            case 'offer':
                return <Gift className="w-5 h-5" />;
            default:
                return <Bell className="w-5 h-5" />;
        }
    };

    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'application':
                return 'bg-blue-500/10 text-blue-600';
            case 'interview':
                return 'bg-purple-500/10 text-purple-600';
            case 'task':
                return 'bg-green-500/10 text-green-600';
            case 'offer':
                return 'bg-yellow-500/10 text-yellow-600';
            default:
                return 'bg-gray-500/10 text-gray-600';
        }
    };

    return (
        <PageContainer>
            <PageHeader
                title="Notifications"
                description={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
                actions={
                    notifications && notifications.length > 0 && (
                        <Button
                            variant="outline"
                            onClick={() => clearAll.mutate()}
                            disabled={clearAll.isPending}
                        >
                            Clear All
                        </Button>
                    )
                }
            />

            {/* Filters */}
            {notifications && notifications.length > 0 && (
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {[
                        { value: 'all', label: 'All' },
                        { value: 'unread', label: 'Unread' },
                        { value: 'application', label: 'Applications' },
                        { value: 'interview', label: 'Interviews' },
                        { value: 'task', label: 'Tasks' },
                    ].map(filter => (
                        <button
                            key={filter.value}
                            onClick={() => setFilterType(filter.value as any)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${filterType === filter.value
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted hover:bg-muted/80'
                                }`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>
            )}

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                        <Skeleton key={i} className="h-24" />
                    ))}
                </div>
            ) : !notifications || notifications.length === 0 ? (
                <EmptyState
                    icon={<Bell className="w-12 h-12" />}
                    title="No notifications"
                    description="You're all caught up! New notifications will appear here."
                />
            ) : (
                <div className="space-y-3">
                    {filteredNotifications?.map(notification => (
                        <div
                            key={notification.id}
                            className={`bg-card p-4 rounded-lg border transition-all hover:shadow-md ${notification.isRead ? 'border-border' : 'border-primary/50 bg-primary/5'
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                {/* Icon */}
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getNotificationColor(notification.type)}`}>
                                    {getNotificationIcon(notification.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2 mb-1">
                                        <h3 className="font-semibold text-sm">{notification.title}</h3>
                                        {!notification.isRead && (
                                            <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />
                                        )}
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs text-muted-foreground">
                                            {formatDistance(new Date(notification.createdAt), new Date(), { addSuffix: true })}
                                        </span>
                                        {notification.actionUrl && (
                                            <Link
                                                to={notification.actionUrl}
                                                className="text-xs text-primary hover:underline"
                                            >
                                                View Details →
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 flex-shrink-0">
                                    {!notification.isRead && (
                                        <button
                                            onClick={() => markAsRead.mutate(notification.id)}
                                            disabled={markAsRead.isPending}
                                            className="p-2 hover:bg-muted rounded-md transition-colors"
                                            title="Mark as read"
                                        >
                                            <Check className="w-4 h-4" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => deleteNotification.mutate(notification.id)}
                                        disabled={deleteNotification.isPending}
                                        className="p-2 hover:bg-destructive/10 text-destructive rounded-md transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </PageContainer>
    );
}
