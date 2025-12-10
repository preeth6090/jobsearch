export interface DashboardStats {
    activeApplications: number;
    interviewsScheduled: number;
    offers: number;
    tasksDueToday: number;
}

export interface ActivityItem {
    id: string;
    type: 'application' | 'task' | 'interview';
    title: string;
    description: string;
    timestamp: string;
}

export interface ChartDataPoint {
    date: string;
    value: number;
    label?: string;
}

export interface DashboardData {
    stats: DashboardStats;
    recentActivity: ActivityItem[];
    applicationsOverTime: ChartDataPoint[];
    successRate: {
        total: number;
        interviewing: number;
        offers: number;
    };
}
