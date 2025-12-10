import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { Card } from './Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface StatCardProps {
    title: string;
    value: string | number;
    icon?: LucideIcon;
    trend?: number;
    trendLabel?: string;
    description?: string;
    className?: string;
}

export function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    trendLabel,
    description,
    className,
}: StatCardProps) {
    const getTrendIcon = () => {
        if (!trend) return null;
        if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-500" />;
        if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    };

    const getTrendColor = () => {
        if (!trend) return 'text-muted-foreground';
        if (trend > 0) return 'text-green-500';
        if (trend < 0) return 'text-red-500';
        return 'text-muted-foreground';
    };

    return (
        <Card hover className={cn('relative overflow-hidden', className)}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <div className="mt-2 flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold">{value}</h3>
                        {trend !== undefined && (
                            <div className={cn('flex items-center gap-1 text-sm', getTrendColor())}>
                                {getTrendIcon()}
                                <span>{Math.abs(trend)}%</span>
                            </div>
                        )}
                    </div>
                    {(trendLabel || description) && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            {trendLabel || description}
                        </p>
                    )}
                </div>
                {Icon && (
                    <div className="rounded-lg bg-primary/10 p-3">
                        <Icon className="h-6 w-6 text-primary" />
                    </div>
                )}
            </div>
            {/* Decorative gradient */}
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary/5 blur-2xl" />
        </Card>
    );
}
