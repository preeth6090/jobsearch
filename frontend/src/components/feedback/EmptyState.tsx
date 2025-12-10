import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn('flex flex-col items-center justify-center py-12 text-center', className)}>
            {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
            <h3 className="text-lg font-semibold">{title}</h3>
            {description && <p className="mt-2 text-sm text-muted-foreground max-w-sm">{description}</p>}
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}

export interface AlertBannerProps {
    variant?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
    children: React.ReactNode;
    className?: string;
}

export function AlertBanner({ variant = 'info', title, children, className }: AlertBannerProps) {
    const variantConfig = {
        info: {
            icon: Info,
            className: 'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/30 dark:text-blue-200 dark:border-blue-900',
        },
        success: {
            icon: CheckCircle,
            className: 'bg-green-50 text-green-900 border-green-200 dark:bg-green-950/30 dark:text-green-200 dark:border-green-900',
        },
        warning: {
            icon: AlertCircle,
            className: 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/30 dark:text-amber-200 dark:border-amber-900',
        },
        error: {
            icon: XCircle,
            className: 'bg-red-50 text-red-900 border-red-200 dark:bg-red-950/30 dark:text-red-200 dark:border-red-900',
        },
    };

    const config = variantConfig[variant];
    const Icon = config.icon;

    return (
        <div className={cn('flex gap-3 rounded-lg border p-4', config.className, className)}>
            <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
                {title && <h5 className="mb-1 font-semibold">{title}</h5>}
                <div className="text-sm">{children}</div>
            </div>
        </div>
    );
}
