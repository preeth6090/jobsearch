import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    hover?: boolean;
}

export function Card({ className, children, hover = false, ...props }: CardProps) {
    return (
        <div
            className={cn(
                'rounded-xl border bg-card p-6 text-card-foreground shadow-sm transition-all duration-200',
                hover && 'hover:shadow-md hover:scale-[1.02]',
                className
            )}
            {...props}
        >
            {children}
        </div>
    );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
    return (
        <div className={cn('flex flex-col space-y-1.5', className)} {...props}>
            {children}
        </div>
    );
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    children: React.ReactNode;
}

export function CardTitle({ className, children, ...props }: CardTitleProps) {
    return (
        <h3 className={cn('text-2xl font-semibold leading-none tracking-tight', className)} {...props}>
            {children}
        </h3>
    );
}

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
    children: React.ReactNode;
}

export function CardDescription({ className, children, ...props }: CardDescriptionProps) {
    return (
        <p className={cn('text-sm text-muted-foreground', className)} {...props}>
            {children}
        </p>
    );
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

export function CardContent({ className, children, ...props }: CardContentProps) {
    return (
        <div className={cn('pt-6', className)} {...props}>
            {children}
        </div>
    );
}
