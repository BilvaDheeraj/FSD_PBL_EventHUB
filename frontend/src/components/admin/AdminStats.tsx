'use client';
import { StatCard } from '@/components/ui';
import { Users, Calendar, CreditCard, Building2 } from 'lucide-react';
import type { AdminAnalytics } from '@/types';

interface AdminStatsProps {
    analytics: AdminAnalytics;
}

export function AdminStats({ analytics }: AdminStatsProps) {
    const stats = [
        { label: 'Total Users', value: analytics.totalUsers, icon: <Users className="w-6 h-6" />, colorClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
        { label: 'Active Events', value: analytics.totalEvents, icon: <Calendar className="w-6 h-6" />, colorClass: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' },
        { label: 'Registrations', value: analytics.totalRegistrations, icon: <CreditCard className="w-6 h-6" />, colorClass: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
        { label: 'Colleges', value: analytics.totalColleges, icon: <Building2 className="w-6 h-6" />, colorClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>
    );
}
