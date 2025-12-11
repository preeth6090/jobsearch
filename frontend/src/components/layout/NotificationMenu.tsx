import { useState, useRef, useEffect } from 'react';
import { Bell, X, Check, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    timestamp: Date;
}

export function NotificationMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: '1',
            title: 'Application Status Updated',
            message: 'Your application for Senior Backend Developer has been moved to screening stage.',
            type: 'info',
            read: false,
            timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
        },
        {
            id: '2',
            title: 'Interview Scheduled',
            message: 'Interview with Tech Corp Inc scheduled for tomorrow at 2:00 PM.',
            type: 'success',
            read: false,
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        },
        {
            id: '3',
            title: 'Task Reminder',
            message: 'You have 2 tasks due today.',
            type: 'warning',
            read: true,
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        },
    ]);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter((n) => !n.read).length;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    };

    const markAllAsRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const deleteNotification = (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const getTypeColor = (type: Notification['type']) => {
        switch (type) {
            case 'success':
                return 'bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400';
            case 'warning':
                return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-950 dark:text-yellow-400';
            case 'error':
                return 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400';
            default:
                return 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400';
        }
    };

    const formatTimestamp = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <Button
                variant="ghost"
                size="sm"
                className="relative h-9 w-9 p-0"
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                    <span className="absolute right-1 top-1 flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                    </span>
                )}
            </Button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-96 rounded-lg border bg-card shadow-lg z-50 max-h-[600px] flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b px-4 py-3">
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold">Notifications</h3>
                            {unreadCount > 0 && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-white">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="text-xs text-primary hover:underline"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg p-1 hover:bg-accent"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="flex-1 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Bell className="h-12 w-12 text-muted-foreground/20 mb-3" />
                                <p className="text-sm text-muted-foreground">No notifications</p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {notifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={cn(
                                            'group p-4 transition-colors hover:bg-accent',
                                            !notification.read && 'bg-primary/5'
                                        )}
                                    >
                                        <div className="flex gap-3">
                                            {/* Icon */}
                                            <div className={cn('flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center', getTypeColor(notification.type))}>
                                                <Bell className="h-4 w-4" />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2 mb-1">
                                                    <h4 className="text-sm font-medium">{notification.title}</h4>
                                                    {!notification.read && (
                                                        <div className="flex-shrink-0 h-2 w-2 rounded-full bg-primary" />
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatTimestamp(notification.timestamp)}
                                                    </span>
                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {!notification.read && (
                                                            <button
                                                                onClick={() => markAsRead(notification.id)}
                                                                className="p-1 rounded hover:bg-background"
                                                                title="Mark as read"
                                                            >
                                                                <Check className="h-3 w-3" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => deleteNotification(notification.id)}
                                                            className="p-1 rounded hover:bg-background"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="border-t px-4 py-3">
                            <button className="w-full text-sm text-primary hover:underline">
                                View all notifications
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
