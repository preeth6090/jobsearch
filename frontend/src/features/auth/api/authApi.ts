import { apiClient } from '@/lib/apiClient';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
}

export interface User {
    id: number;
    email: string;
    fullName: string;
    avatar?: string;
    role?: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface UpdateProfileRequest {
    fullName?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
}

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export const authApi = {
    // Login
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/login',
            credentials
        );
        return response.data;
    },

    // Register
    register: async (data: RegisterRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/register',
            data
        );
        return response.data;
    },

    // Get Profile
    getProfile: async (): Promise<User> => {
        const response = await apiClient.get<ApiResponse<User>>('/auth/profile');
        return response.data;
    },

    // Update Profile
    updateProfile: async (data: UpdateProfileRequest): Promise<User> => {
        const response = await apiClient.put<ApiResponse<User>>(
            '/auth/profile',
            data
        );
        return response.data;
    },

    // Refresh Token
    refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
        const response = await apiClient.post<ApiResponse<AuthResponse>>(
            '/auth/refresh',
            { refreshToken }
        );
        return response.data;
    },

    // Logout
    logout: async (): Promise<void> => {
        await apiClient.post('/auth/logout');
    },
};
