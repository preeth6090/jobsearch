export const APP_NAME = 'Job Search AI Assistant';
export const APP_DESCRIPTION = 'AI-powered assistant to streamline your job search';

export const ROUTES = {
    HOME: '/',
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    DASHBOARD: '/app/dashboard',
    APPLICATIONS: '/app/applications',
    APPLICATION_DETAIL: '/app/applications/:id',
    TASKS: '/app/tasks',
    JD_ANALYZER: '/app/jd-analyzer',
    INTERVIEW_COACH: '/app/interview-coach',
    INSIGHTS: '/app/insights',
    SETTINGS: '/app/settings',
    PROFILE: '/app/profile',
    NOTIFICATIONS: '/app/notifications',
    RESUME_LIBRARY: '/app/resume-library',
    JOB_SEARCH: '/app/job-search',
    ADMIN: '/app/admin',
} as const;

export const APPLICATION_STATUSES = {
    TO_APPLY: 'to_apply',
    APPLIED: 'applied',
    INTERVIEWING: 'interviewing',
    OFFER: 'offer',
    REJECTED: 'rejected',
} as const;

export const TASK_PRIORITIES = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
} as const;

export const THEME_PRESETS = {
    DEFAULT: 'default',
    WARM: 'warm',
    NEUTRAL: 'neutral',
} as const;
