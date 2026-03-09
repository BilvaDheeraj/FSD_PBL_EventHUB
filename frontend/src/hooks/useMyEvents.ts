'use client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { Event } from '@/types';

/** Hook for organizers to fetch their own events */
export function useMyEvents() {
    const { user } = useAuth();
    return useQuery<Event[]>({
        queryKey: ['myEvents', user?.id],
        queryFn: async () => {
            const { data } = await api.get('/api/events?limit=100');
            return (data.events as Event[]).filter(e => (e.organizerId as any)?.id === user?.id || (e as any).organizer?.id === user?.id);
        },
        enabled: !!user && (user.role === 'organizer' || user.role === 'admin'),
    });
}
