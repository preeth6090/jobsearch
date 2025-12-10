import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { DashboardData } from '../types';

export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard'],
        queryFn: async () => {
            const response = await apiClient.get<DashboardData>('/dashboard');
            return response;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
}
