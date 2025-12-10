import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';

export interface Profile {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    currentRole: string;
    company: string;
    yearsOfExperience: number;
    preferredLocations: string[];
    expectedCtc: number;
    currentCtc: number;
    noticePeriod: number;
    skills: string[];
    education: Array<{
        degree: string;
        field: string;
        institution: string;
        year: number;
    }>;
    experience: Array<{
        company: string;
        role: string;
        duration: string;
        description: string;
    }>;
    resumeUrl: string | null;
    linkedinUrl: string;
    githubUrl: string;
}

export interface UpdateProfileDto extends Partial<Omit<Profile, 'id' | 'email'>> { }

// Get user profile
export function useProfile() {
    return useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const response = await apiClient.get<Profile>('/profile');
            return response;
        },
    });
}

// Update profile
export function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateProfileDto) => {
            const response = await apiClient.put<Profile>('/profile', data);
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
    });
}

// Upload resume
export function useUploadResume() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append('resume', file);

            // Note: In real app, this would be a multipart/form-data upload
            // For json-server, we'll just update the resumeUrl field
            const response = await apiClient.put<Profile>('/profile', {
                resumeUrl: `https://storage.example.com/resumes/${file.name}`,
            });
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
    });
}
