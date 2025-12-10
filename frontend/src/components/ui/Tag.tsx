import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TagProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'primary' | 'secondary';
    onRemove?: () => void;
    children: React.ReactNode;
}

export function Tag({ className, variant = 'default', onRemove, children, ...props }: TagProps) {
    const variantStyles = {
        default: 'bg-muted text-muted-foreground hover:bg-muted/80',
        primary: 'bg-primary/10 text-primary hover:bg-primary/20',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    };

    return (
        <div
            className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors',
                variantStyles[variant],
                className
            )}
            {...props}
        >
            <span>{children}</span>
            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    className="ml-0.5 rounded-sm hover:bg-black/10 dark:hover:bg-white/10"
                >
                    <X className="h-3 w-3" />
                    <span className="sr-only">Remove</span>
                </button>
            )}
        </div>
    );
}
