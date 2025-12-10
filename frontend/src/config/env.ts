export const env = {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
    enableJobSearch: import.meta.env.VITE_ENABLE_JOB_SEARCH === 'true',
    enableAdmin: import.meta.env.VITE_ENABLE_ADMIN === 'true',
    environment: import.meta.env.VITE_ENV || 'development',
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
} as const;
