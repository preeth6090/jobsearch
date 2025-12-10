import { http, HttpResponse } from 'msw';
import type { DashboardData } from '@/features/dashboard/types';

const mockDashboardData: DashboardData = {
    stats: {
        activeApplications: 12,
        interviewsScheduled: 3,
        offers: 1,
        tasksDueToday: 4,
    },
    recentActivity: [
        {
            id: '1',
            type: 'interview',
            title: 'Interview with Google',
            description: 'Second round technical interview scheduled',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: '2',
            type: 'application',
            title: 'Applied to Microsoft',
            description: 'Frontend Developer position',
            timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: '3',
            type: 'task',
            title: 'Completed resume update',
            description: 'Updated resume for backend positions',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
        {
            id: '4',
            type: 'application',
            title: 'Offer from Meta',
            description: 'Received offer letter',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
    ],
    applicationsOverTime: [
        { date: '2024-11-01', value: 2 },
        { date: '2024-11-05', value: 5 },
        { date: '2024-11-10', value: 8 },
        { date: '2024-11-15', value: 10 },
        { date: '2024-11-20', value: 12 },
        { date: '2024-11-25', value: 15 },
    ],
    successRate: {
        total: 15,
        interviewing: 3,
        offers: 1,
    },
};

export const dashboardHandlers = [
    http.get('/api/dashboard', () => {
        return HttpResponse.json(mockDashboardData);
    }),
];
