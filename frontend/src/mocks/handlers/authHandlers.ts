import { http, HttpResponse, delay } from 'msw';
import type { LoginRequest, LoginResponse, User } from '@/features/auth/types';

// Mock user data
const mockUser: User = {
    id: 1, // Changed from '1' to 1 to match number type
    email: 'demo@example.com',
    fullName: 'John Doe', // Changed from 'name' to 'fullName'
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    role: 'user',
    createdAt: new Date().toISOString(),
};

export const authHandlers = [
    // Login
    http.post('/api/auth/login', async ({ request }) => {
        await delay(800);
        const body = (await request.json()) as LoginRequest;

        // Simple mock validation
        if (body.email === 'demo@example.com' && body.password === 'password') {
            const response: LoginResponse = {
                user: mockUser,
                accessToken: 'mock-jwt-token-' + Date.now(),
                refreshToken: 'mock-refresh-token-' + Date.now(),
            };
            return HttpResponse.json(response);
        }

        return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }),

    // Also add non-prefixed version for direct calls
    http.post('/auth/login', async ({ request }) => {
        await delay(800);
        const body = (await request.json()) as LoginRequest;

        // Simple mock validation
        if (body.email === 'demo@example.com' && body.password === 'password') {
            const response: LoginResponse = {
                user: mockUser,
                accessToken: 'mock-jwt-token-' + Date.now(),
                refreshToken: 'mock-refresh-token-' + Date.now(),
            };
            return HttpResponse.json(response);
        }

        return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }),

    // Register
    http.post('/api/auth/register', async ({ request }) => {
        await delay(800);
        const body = await request.json();
        const response: LoginResponse = {
            user: {
                ...mockUser,
                // @ts-expect-error - body type
                email: body.email,
                // @ts-expect-error - body type
                name: body.name,
            },
            token: 'mock-jwt-token-' + Date.now(),
        };
        return HttpResponse.json(response);
    }),

    http.post('/auth/register', async ({ request }) => {
        await delay(800);
        const body = await request.json();
        const response: LoginResponse = {
            user: {
                ...mockUser,
                // @ts-expect-error - body type
                email: body.email,
                // @ts-expect-error - body type
                name: body.name,
            },
            token: 'mock-jwt-token-' + Date.now(),
        };
        return HttpResponse.json(response);
    }),

    // Forgot Password
    http.post('/api/auth/forgot-password', async ({ request }) => {
        await delay(1000);
        const body = await request.json();
        // @ts-expect-error - body type
        console.log('Password reset email sent to:', body.email);
        return HttpResponse.json({
            success: true,
            message: 'Password reset email sent',
        });
    }),

    http.post('/auth/forgot-password', async ({ request }) => {
        await delay(1000);
        const body = await request.json();
        // @ts-expect-error - body type
        console.log('Password reset email sent to:', body.email);
        return HttpResponse.json({
            success: true,
            message: 'Password reset email sent',
        });
    }),

    // Reset Password
    http.post('/api/auth/reset-password', async ({ request }) => {
        await delay(800);
        const body = await request.json();
        // @ts-expect-error - body type
        console.log('Password reset for token:', body.token);
        return HttpResponse.json({
            success: true,
            message: 'Password reset successfully',
        });
    }),

    http.post('/auth/reset-password', async ({ request }) => {
        await delay(800);
        const body = await request.json();
        // @ts-expect-error - body type
        console.log('Password reset for token:', body.token);
        return HttpResponse.json({
            success: true,
            message: 'Password reset successfully',
        });
    }),

    // Get current user
    http.get('/api/auth/me', () => {
        return HttpResponse.json(mockUser);
    }),

    // Logout
    http.post('/api/auth/logout', () => {
        return HttpResponse.json({ message: 'Logged out successfully' });
    }),
];
