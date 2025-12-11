// Auth types
export interface User {
    id: number;  // Changed from string to number to match backend
    email: string;
    fullName: string;  // Changed from 'name' to 'fullName' to match backend
    avatar?: string;
    role?: string;  // Changed from 'user' | 'admin' to optional string
    createdAt?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    accessToken: string;  // Backend returns accessToken
    refreshToken: string;  // Backend returns refreshToken
}

export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;  // Changed from 'name' to 'fullName'
}

