import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { Application, CreateApplicationDto, UpdateApplicationDto } from '../types';

// Get all applications
export function useApplications() {
    return useQuery({
        queryKey: ['applications'],
        queryFn: async () => {
            const response = await apiClient.get<Application[]>('/applications');
            return response;
        },
    });
}

// Get single application
export function useApplication(id: string) {
    return useQuery({
        queryKey: ['applications', id],
        queryFn: async () => {
            const response = await apiClient.get<Application>(`/applications/${id}`);
            return response;
        },
        enabled: !!id,
    });
}

// Create application
export function useCreateApplication() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateApplicationDto) => {
            const response = await apiClient.post<Application>('/applications', data);
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// Update application
export function useUpdateApplication() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateApplicationDto) => {
            const { id, ...updateData } = data;
            const response = await apiClient.put<Application>(`/applications/${id}`, updateData);
            return response;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
            queryClient.invalidateQueries({ queryKey: ['applications', data.id] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

// Delete application
export function useDeleteApplication() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/applications/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['applications'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
