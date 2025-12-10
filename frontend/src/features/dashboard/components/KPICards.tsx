import { StatCard } from '@/components/data-display/StatCard';
import { Briefcase, Calendar, Trophy, CheckSquare } from 'lucide-react';
import type { DashboardStats } from '../types';

interface KPICardsProps {
    stats: DashboardStats;
}

export function KPICards({ stats }: KPICardsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
                title="Active Applications"
                value={stats.activeApplications}
                icon={Briefcase}
                trend={15}
                trendLabel="vs last month"
            />
            <StatCard
                title="Interviews"
                value={stats.interviewsScheduled}
                icon={Calendar}
                trend={50}
                trendLabel="vs last month"
            />
            <StatCard
                title="Offers"
                value={stats.offers}
                icon={Trophy}
                trend={0}
                trendLabel="vs last month"
            />
            <StatCard
                title="Tasks Due"
                value={stats.tasksDueToday}
                icon={CheckSquare}
                trend={-25}
                trendLabel="vs yesterday"
            />
        </div>
    );
}
