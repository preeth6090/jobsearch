import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { DashboardData } from '../types';

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    error?: unknown;
}

export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard'],
        queryFn: async () => {
            const response = await apiClient.get<ApiResponse<DashboardData>>('/dashboard');
            return response.data; // Extract the data property
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
}
