'use client';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ShieldX } from 'lucide-react';
import type { UserRole } from '@/types';

interface PermissionGuardProps {
    roles: UserRole[];
    children: React.ReactNode;
}

/**
 * Wraps any page/component to restrict access by role.
 * Shows a styled "Insufficient Permissions" screen if the user's role
 * doesn't match the allowed roles.
 */
export function PermissionGuard({ roles, children }: PermissionGuardProps) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) router.replace('/login');
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) return null;

    if (!roles.includes(user.role as UserRole)) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
                <div className="w-20 h-20 rounded-3xl bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <ShieldX className="w-10 h-10 text-red-500" />
                </div>
                <div className="text-center">
                    <h1 className="text-3xl font-black mb-2">Insufficient Permissions</h1>
                    <p className="text-muted-foreground max-w-sm">
                        You don't have permission to access this page.
                        {roles.includes('organizer') && ' This page is for event organizers only.'}
                        {roles.includes('admin') && ' This page is for administrators only.'}
                    </p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => router.back()}
                        className="px-5 py-2.5 rounded-xl border font-semibold text-sm hover:bg-muted transition-colors">
                        ← Go Back
                    </button>
                    <button onClick={() => router.push('/events')}
                        className="px-5 py-2.5 rounded-xl gradient-primary text-white font-semibold text-sm hover:opacity-90 transition-all">
                        Browse Events
                    </button>
                </div>
                <p className="text-xs text-muted-foreground">
                    Logged in as <strong>{user.name}</strong> · Role: <strong className="capitalize">{user.role}</strong>
                </p>
            </div>
        );
    }

    return <>{children}</>;
}
