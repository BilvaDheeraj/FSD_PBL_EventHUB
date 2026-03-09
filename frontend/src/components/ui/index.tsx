// Re-usable UI Component Library for EventHub
// These are lightweight ShadCN-compatible components using Tailwind CSS

import { cn } from '@/lib/utils';
import React from 'react';

/* ─── Badge ─────────────────────────────────────────────── */
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
    const variants = {
        default: 'bg-primary/10 text-primary',
        success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        error: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    };
    return (
        <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold', variants[variant], className)} {...props}>
            {children}
        </span>
    );
}

/* ─── Button ─────────────────────────────────────────────── */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
}

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...props }: ButtonProps) {
    const variants = {
        primary: 'gradient-primary text-white shadow-lg hover:opacity-90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        outline: 'border border-input bg-background hover:bg-muted',
        ghost: 'hover:bg-muted hover:text-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    };
    const sizes = { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' };
    return (
        <button
            className={cn('inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed', variants[variant], sizes[size], className)}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
            {children}
        </button>
    );
}

/* ─── Card ───────────────────────────────────────────────── */
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn('rounded-2xl border bg-card text-card-foreground shadow-sm', className)} {...props}>
            {children}
        </div>
    );
}
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('p-6 pb-0', className)} {...props} />;
}
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('p-6', className)} {...props} />;
}
export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('p-6 pt-0 flex items-center', className)} {...props} />;
}

/* ─── Input ──────────────────────────────────────────────── */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}
export function Input({ label, error, className, ...props }: InputProps) {
    return (
        <div className="w-full">
            {label && <label className="block text-sm font-medium mb-1.5">{label}</label>}
            <input
                className={cn(
                    'w-full px-4 py-2.5 rounded-xl border bg-background text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/50',
                    error && 'border-destructive',
                    className
                )}
                {...props}
            />
            {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
    );
}

/* ─── Skeleton ───────────────────────────────────────────── */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('animate-pulse rounded-lg bg-muted', className)} {...props} />;
}

/* ─── Stat Card ──────────────────────────────────────────── */
interface StatCardProps { label: string; value: string | number; icon: React.ReactNode; colorClass?: string; }
export function StatCard({ label, value, icon, colorClass = 'bg-violet-100 text-violet-700' }: StatCardProps) {
    return (
        <Card className="p-5 flex items-center gap-4">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', colorClass)}>
                {icon}
            </div>
            <div>
                <p className="text-2xl font-black">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
            </div>
        </Card>
    );
}
