import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Notification {
    id: string;
    userId: string;
    type: 'application' | 'interview' | 'task' | 'offer' | 'system';
    title: string;
    message: string;
    applicationId?: string;
    taskId?: string;
    createdAt: string;
    isRead: boolean;
    actionUrl: string;
}

// Fetch all notifications
export function useNotifications() {
    return useQuery<Notification[]>({
        queryKey: ['notifications'],
        queryFn: () => apiClient.get<Notification[]>('/notifications'),
    });
}

// Get unread count
export function useUnreadCount() {
    return useQuery<number>({
        queryKey: ['notifications', 'unread-count'],
        queryFn: async () => {
            const notifications = await apiClient.get<Notification[]>('/notifications');
            return notifications.filter((n: Notification) => !n.isRead).length;
        },
    });
}

// Mark as read
export function useMarkAsRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notificationId: string) =>
            apiClient.patch(`/notifications/${notificationId}`, { isRead: true }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

// Delete notification
export function useDeleteNotification() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notificationId: string) =>
            apiClient.delete(`/notifications/${notificationId}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}

// Clear all notifications
export function useClearAllNotifications() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const notifications = await apiClient.get<Notification[]>('/notifications');
            await Promise.all(
                notifications.map((n: Notification) => apiClient.delete(`/notifications/${n.id}`))
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });
}
