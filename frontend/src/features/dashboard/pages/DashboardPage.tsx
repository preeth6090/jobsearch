import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/data-display/Card';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { useDashboard } from '../hooks/useDashboard';
import { KPICards } from '../components/KPICards';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { AIDailySummaryCard } from '../components/AIDailySummaryCard';
import { AINextDayPlanCard } from '../components/AINextDayPlanCard';

export default function DashboardPage() {
    const { data, isLoading, error } = useDashboard();

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Dashboard" description="Loading your dashboard..." />
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Skeleton className="h-32" />
                        <Skeleton className="h-32" />
                        <Skeleton className="h-32" />
                        <Skeleton className="h-32" />
                    </div>
                    <Skeleton className="h-64" />
                </div>
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Dashboard" />
                <AlertBanner variant="error" title="Error loading dashboard">
                    {error instanceof Error ? error.message : 'Failed to load dashboard data'}
                </AlertBanner>
            </PageContainer>
        );
    }

    if (!data) {
        return (
            <PageContainer>
                <PageHeader title="Dashboard" />
                <p className="text-muted-foreground">No data available</p>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Dashboard"
                description="Welcome back! Here's an overview of your job search."
            />

            <div className="space-y-6">
                {/* KPI Cards */}
                <KPICards stats={data.stats} />

                {/* AI-Powered Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AIDailySummaryCard />
                    <AINextDayPlanCard />
                </div>

                {/* Activity and Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Activity */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ActivityTimeline activities={data.recentActivity} />
                        </CardContent>
                    </Card>

                    {/* Success Rate */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Success Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Total Applications</span>
                                        <span className="font-semibold">{data.successRate.total}</span>
                                    </div>
                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 transition-all" style={{ width: '100%' }} />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Interviewing</span>
                                        <span className="font-semibold">{data.successRate.interviewing}</span>
                                    </div>
                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-purple-500 transition-all"
                                            style={{
                                                width: `${(data.successRate.interviewing / data.successRate.total) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Offers</span>
                                        <span className="font-semibold">{data.successRate.offers}</span>
                                    </div>
                                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-green-500 transition-all"
                                            style={{
                                                width: `${(data.successRate.offers / data.successRate.total) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageContainer>
    );
}
