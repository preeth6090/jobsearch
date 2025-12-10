import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface JobListing {
    id: string;
    title: string;
    company: string;
    location: string;
    salaryMin: number;
    salaryMax: number;
    type: string;
    experience: string;
    postedDate: string;
    description: string;
    skills: string[];
    matchScore: number;
    isSaved: boolean;
}

// Fetch job listings with optional filters
export function useJobSearch(filters?: {
    location?: string;
    experience?: string;
    skills?: string[];
}) {
    return useQuery<JobListing[]>({
        queryKey: ['jobListings', filters],
        queryFn: async () => {
            const jobs = await apiClient.get<JobListing[]>('/jobListings');
            // Simple client-side filtering (in real app, this would be server-side)
            return jobs.filter(job => {
                if (filters?.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) {
                    return false;
                }
                return true;
            });
        },
    });
}

// Fetch saved jobs
export function useSavedJobs() {
    return useQuery<string[]>({
        queryKey: ['savedJobs'],
        queryFn: () => apiClient.get<string[]>('/savedJobs'),
    });
}

// Save a job
export function useSaveJob() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (jobId: string) => {
            const savedJobs = await apiClient.get<string[]>('/savedJobs');
            if (!savedJobs.includes(jobId)) {
                savedJobs.push(jobId);
            }
            return apiClient.put('/savedJobs', savedJobs);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savedJobs'] });
            queryClient.invalidateQueries({ queryKey: ['jobListings'] });
        },
    });
}

// Unsave a job
export function useUnsaveJob() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (jobId: string) => {
            const savedJobs = await apiClient.get<string[]>('/savedJobs');
            const filtered = savedJobs.filter(id => id !== jobId);
            return apiClient.put('/savedJobs', filtered);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savedJobs'] });
            queryClient.invalidateQueries({ queryKey: ['jobListings'] });
        },
    });
}
