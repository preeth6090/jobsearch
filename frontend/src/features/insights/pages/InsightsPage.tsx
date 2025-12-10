import { useState } from 'react';
import { PageContainer, PageHeader } from '@/components/layout/PageContainer';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AlertBanner } from '@/components/feedback/EmptyState';
import { TrendingUp, Briefcase, Target, Clock, Award, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import { AIStrengthsWeaknessesCard } from '../components/AIStrengthsWeaknessesCard';
import { AIImprovementPlanCard } from '../components/AIImprovementPlanCard';
import { AITrendingTopicsCard } from '../components/AITrendingTopicsCard';
import type { AIImprovementPlan } from '@/types/ai';

export default function InsightsPage() {
    const [showAIInsights, setShowAIInsights] = useState(false);

    const { data: insights, isLoading, error } = useQuery({
        queryKey: ['insights'],
        queryFn: async () => {
            const response = await apiClient.get<any>('/insights');
            return response;
        },
    });

    // AI Strengths/Weaknesses Query
    const {
        data: strengthsWeaknesses,
        isLoading: isLoadingSW,
        refetch: refetchSW,
    } = useQuery({
        queryKey: ['ai-strengths-weaknesses'],
        queryFn: () => apiClient.getStrengthsWeaknesses(),
        enabled: showAIInsights,
    });

    // AI Improvement Plan Query
    const { data: improvementPlan, isLoading: isLoadingPlan } = useQuery({
        queryKey: ['ai-improvement-plan'],
        queryFn: () => apiClient.getImprovementPlan(),
        enabled: showAIInsights,
    });

    // AI Trending Topics Query
    const {
        data: trendingTopics,
        isLoading: isLoadingTopics,
        refetch: refetchTopics,
    } = useQuery({
        queryKey: ['ai-trending-topics'],
        queryFn: () => apiClient.getTrendingTopics(),
        enabled: showAIInsights,
    });

    // Regenerate Plan Mutation
    const regeneratePlanMutation = useMutation({
        mutationFn: async () => {
            return await apiClient.post<AIImprovementPlan>(
                '/ai/insights/improvement-plan',
                { regenerate: true }
            );
        },
    });

    if (isLoading) {
        return (
            <PageContainer>
                <PageHeader title="Insights" description="Loading insights..." />
                <Skeleton className="h-96" />
            </PageContainer>
        );
    }

    if (error) {
        return (
            <PageContainer>
                <PageHeader title="Insights" />
                <AlertBanner variant="error" title="Error loading insights">
                    {error instanceof Error ? error.message : 'Failed to load insights'}
                </AlertBanner>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <PageHeader
                title="Insights & Analytics"
                description="Track your job search progress and identify improvement opportunities"
            />

            {insights && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <div className="flex justify-between items-start mb-2">
                                <div className="p-2 bg-blue-500/10 rounded-lg">
                                    <Briefcase className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{insights.applicationsByMonth.reduce((sum: number, m: any) => sum + m.count, 0)}</p>
                                    <p className="text-sm text-muted-foreground">Total Applications</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-card p-6 rounded-lg border border-border">
                            <div className="flex justify-between items-start mb-2">
                                <div className="p-2 bg-green-500/10 rounded-lg">
                                    <Target className="w-5 h-5 text-green-600" />
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{insights.responseRate.rate}%</p>
                                    <p className="text-sm text-muted-foreground">Response Rate</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-green-600 mt-2">
                                <TrendingUp className="w-3 h-3" />
                                <span>+5% from last month</span>
                            </div>
                        </div>

                        <div className="bg-card p-6 rounded-lg border border-border">
                            <div className="flex justify-between items-start mb-2">
                                <div className="p-2 bg-yellow-500/10 rounded-lg">
                                    <Clock className="w-5 h-5 text-yellow-600" />
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{insights.averageTimeToResponse}</p>
                                    <p className="text-sm text-muted-foreground">Avg. Response Time (days)</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-card p-6 rounded-lg border border-border">
                            <div className="flex justify-between items-start mb-2">
                                <div className="p-2 bg-purple-500/10 rounded-lg">
                                    <Award className="w-5 h-5 text-purple-600" />
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">
                                        {Object.values(insights.applicationsByStage).reduce((a: number, b: any) => a + b, 0)}
                                    </p>
                                    <p className="text-sm text-muted-foreground">Active Pipeline</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Applications by Stage */}
                    <div className="bg-card p-6 rounded-lg border border-border">
                        <h3 className="font-semibold text-lg mb-4">Applications by Stage</h3>

                        <div className="space-y-3">
                            {Object.entries(insights.applicationsByStage).map(([stage, count]: [string, any]) => {
                                const total = Object.values(insights.applicationsByStage).reduce((a: number, b: any) => a + b, 0);
                                const percentage = (count / total) * 100;

                                return (
                                    <div key={stage}>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-sm capitalize">{stage}</span>
                                            <span className="text-sm font-medium">{count}</span>
                                        </div>
                                        <div className="w-full bg-muted rounded-full h-2">
                                            <div
                                                className="bg-primary h-2 rounded-full transition-all"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Top Companies */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Top Companies Applied</h3>

                            <div className="space-y-3">
                                {insights.topCompanies.map((company: any, idx: number) => (
                                    <div key={idx} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                                        <span className="font-medium">{company.name}</span>
                                        <span className="text-sm text-muted-foreground">{company.count} applications</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Top Skills */}
                        <div className="bg-card p-6 rounded-lg border border-border">
                            <h3 className="font-semibold text-lg mb-4">Most Demanded Skills</h3>

                            <div className="space-y-3">
                                {insights.topSkills.map((skill: any, idx: number) => (
                                    <div key={idx} className="flex justify-between items-center">
                                        <span className="font-medium">{skill.skill}</span>
                                        <div className="flex items-center gap-2">
                                            <div className="w-32 bg-muted rounded-full h-2">
                                                <div
                                                    className="bg-primary h-2 rounded-full"
                                                    style={{ width: `${(skill.count / insights.topSkills[0].count) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-sm text-muted-foreground w-8">{skill.count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* AI Insights Toggle */}
                    <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-primary/20 p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary/10 rounded-lg">
                                    <Sparkles className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg">AI-Powered Insights</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Get personalized analysis, improvement plans, and trending topics
                                    </p>
                                </div>
                            </div>
                            <Button
                                onClick={() => setShowAIInsights(!showAIInsights)}
                                variant={showAIInsights ? 'outline' : 'primary'}
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                {showAIInsights ? 'Hide AI Insights' : 'Show AI Insights'}
                            </Button>
                        </div>
                    </div>

                    {/* AI Insights Section */}
                    {showAIInsights && (
                        <div className="space-y-6">
                            {/* Strengths & Weaknesses */}
                            {isLoadingSW ? (
                                <Skeleton className="h-96" />
                            ) : (
                                strengthsWeaknesses && (
                                    <AIStrengthsWeaknessesCard
                                        data={strengthsWeaknesses}
                                        onRefresh={() => refetchSW()}
                                    />
                                )
                            )}

                            {/* Improvement Plan */}
                            {isLoadingPlan ? (
                                <Skeleton className="h-96" />
                            ) : (
                                improvementPlan && (
                                    <AIImprovementPlanCard
                                        plan={improvementPlan}
                                        onRegenerate={() => regeneratePlanMutation.mutate()}
                                        onAccept={() =>
                                            alert('Plan accepted! This will be tracked in Tasks.')
                                        }
                                    />
                                )
                            )}

                            {/* Trending Topics */}
                            {isLoadingTopics ? (
                                <Skeleton className="h-96" />
                            ) : (
                                trendingTopics &&
                                trendingTopics.length > 0 && (
                                    <AITrendingTopicsCard
                                        topics={trendingTopics}
                                        onRefresh={() => refetchTopics()}
                                    />
                                )
                            )}
                        </div>
                    )}

                    {/* Applications Over Time */}
                    <div className="bg-card p-6 rounded-lg border border-border">
                        <h3 className="font-semibold text-lg mb-4">Applications Over Time</h3>

                        <div className="h-64 flex items-end gap-4">
                            {insights.applicationsByMonth.map((month: any, idx: number) => {
                                const maxCount = Math.max(...insights.applicationsByMonth.map((m: any) => m.count));
                                const height = (month.count / maxCount) * 100;

                                return (
                                    <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                                        <div className="w-full bg-primary rounded-t-lg" style={{ height: `${height}%` }}>
                                            <span className="text-xs text-center block pt-2 text-primary-foreground">
                                                {month.count}
                                            </span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">{month.month}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </PageContainer>
    );
}
