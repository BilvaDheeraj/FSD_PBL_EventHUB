import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export const formatCurrency = (amount: number, currency = 'INR') =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);

export const formatDate = (date: string | Date) =>
    new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date));

export const getCategoryColor = (category: string): string => {
    const map: Record<string, string> = {
        hackathon: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
        workshop: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        seminar: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        competition: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        meetup: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    };
    return map[category] || 'bg-gray-100 text-gray-700';
};
