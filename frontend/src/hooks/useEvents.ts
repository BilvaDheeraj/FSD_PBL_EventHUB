'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Event, EventCategory } from '@/types';

interface UseEventsParams {
    search?: string;
    category?: EventCategory | 'all';
    college?: number;
    page?: number;
    limit?: number;
}

/** Hook for browsing and searching events with filters */
export function useEvents(params: UseEventsParams = {}) {
    const { search, category, college, page = 1, limit = 12 } = params;

    return useQuery({
        queryKey: ['events', search, category, college, page],
        queryFn: async () => {
            const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
            if (search) qs.set('search', search);
            if (category && category !== 'all') qs.set('category', category);
            if (college) qs.set('college', String(college));
            const { data } = await api.get(`/api/events?${qs}`);
            return data as { events: Event[]; total: number; totalPages: number; page: number };
        },
        staleTime: 30_000,
    });
}
