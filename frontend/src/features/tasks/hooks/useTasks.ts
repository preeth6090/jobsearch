import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Task {
    id: string;
    userId: string;
    title: string;
    description: string;
    dueDate: string;
    priority: 'low' | 'medium' | 'high';
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    type: 'interview_prep' | 'follow_up' | 'offer_action' | 'resume_update' | 'other';
    applicationId?: string;
    createdAt: string;
    updatedAt: string;
    aiGenerated?: boolean;
}

export interface CreateTaskDto {
    title: string;
    description?: string;
    dueDate: string;
    priority?: Task['priority'];
    type?: Task['type'];
    applicationId?: string;
}

export interface UpdateTaskDto extends Partial<CreateTaskDto> {
    id: string;
    status?: Task['status'];
}

// Get all tasks
export function useTasks(filter?: { status?: Task['status']; applicationId?: string }) {
    return useQuery({
        queryKey: ['tasks', filter],
        queryFn: async () => {
            let url = '/tasks';
            const params = new URLSearchParams();

            if (filter?.status) params.append('status', filter.status);
            if (filter?.applicationId) params.append('applicationId', filter.applicationId);

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await apiClient.get<Task[]>(url);
            return response;
        },
    });
}

// Get single task
export function useTask(id: string) {
    return useQuery({
        queryKey: ['tasks', id],
        queryFn: async () => {
            const response = await apiClient.get<Task>(`/tasks/${id}`);
            return response;
        },
        enabled: !!id,
    });
}

// Create task
export function useCreateTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateTaskDto) => {
            const response = await apiClient.post<Task>('/tasks', data);
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// Update task
export function useUpdateTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateTaskDto) => {
            const { id, ...updateData } = data;
            const response = await apiClient.put<Task>(`/tasks/${id}`, updateData);
            return response;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['tasks', data.id] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// Delete task
export function useDeleteTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/tasks/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// Mark task as complete
export function useCompleteTask() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            const response = await apiClient.patch<Task>(`/tasks/${id}`, { status: 'completed' });
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
