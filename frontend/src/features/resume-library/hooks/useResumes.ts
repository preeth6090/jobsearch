import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Resume {
    id: string;
    userId: string;
    name: string;
    fileName: string;
    fileSize: number;
    uploadDate: string;
    isDefault: boolean;
    version: string;
    tailoredFor: string;
}

// Fetch all resumes
export function useResumes() {
    return useQuery<Resume[]>({
        queryKey: ['resumes'],
        queryFn: () => apiClient.get<Resume[]>('/resumes'),
    });
}

// Upload new resume (simulated)
export function useUploadResume() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (resume: Omit<Resume, 'id' | 'userId' | 'uploadDate'>) => {
            const newResume: Resume = {
                ...resume,
                id: Date.now().toString(),
                userId: '1',
                uploadDate: new Date().toISOString(),
            };
            return apiClient.post<Resume>('/resumes', newResume);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resumes'] });
        },
    });
}

// Delete resume
export function useDeleteResume() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (resumeId: string) => apiClient.delete(`/resumes/${resumeId}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resumes'] });
        },
    });
}

// Set default resume
export function useSetDefaultResume() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (resumeId: string) => {
            // First, get all resumes and update their isDefault status
            const resumes = await apiClient.get<Resume[]>('/resumes');

            // Update all resumes to not default
            await Promise.all(
                resumes.map(resume =>
                    apiClient.patch(`/resumes/${resume.id}`, { isDefault: false })
                )
            );

            // Set the selected resume as default
            return apiClient.patch(`/resumes/${resumeId}`, { isDefault: true });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['resumes'] });
        },
    });
}
