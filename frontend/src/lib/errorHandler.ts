import { logger } from './logger';

export class AppError extends Error {
    constructor(
        message: string,
        public code?: string,
        public statusCode?: number,
        public details?: unknown
    ) {
        super(message);
        this.name = 'AppError';
    }
}

export class ApiError extends AppError {
    constructor(message: string, statusCode: number, details?: unknown) {
        super(message, 'API_ERROR', statusCode, details);
        this.name = 'ApiError';
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: unknown) {
        super(message, 'VALIDATION_ERROR', 400, details);
        this.name = 'ValidationError';
    }
}

export class AuthError extends AppError {
    constructor(message: string) {
        super(message, 'AUTH_ERROR', 401);
        this.name = 'AuthError';
    }
}

export function handleError(error: unknown): AppError {
    logger.logError('Error occurred', error);

    if (error instanceof AppError) {
        return error;
    }

    if (error instanceof Error) {
        return new AppError(error.message);
    }

    return new AppError('An unexpected error occurred');
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof AppError) {
        return error.message;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'An unexpected error occurred';
}
