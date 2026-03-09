'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Registration } from '@/types';

/** Hook for participants to fetch their registrations */
export function useMyRegistrations() {
    return useQuery<Registration[]>({
        queryKey: ['myRegistrations'],
        queryFn: async () => {
            const { data } = await api.get('/api/registrations/my');
            return data;
        },
    });
}
