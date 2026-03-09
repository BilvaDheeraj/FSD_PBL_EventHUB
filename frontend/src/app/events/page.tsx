'use client';
import { useState } from 'react';
import { useEvents } from '@/hooks/useEvents';
import { EventGrid, Pagination } from '@/components/events/EventGrid';
import { EventFilters } from '@/components/events/EventFilters';
import type { EventCategory } from '@/types';

export default function EventsPage() {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<EventCategory | 'all'>('all');
    const [page, setPage] = useState(1);

    const { data, isLoading } = useEvents({ search, category, page });

    return (
        <div className="max-w-7xl mx-auto px-4 py-10" suppressHydrationWarning>
            <div className="mb-8">
                <h1 className="text-4xl font-black mb-2">Browse Events</h1>
                <p className="text-muted-foreground">Discover workshops, hackathons, seminars and more from colleges near you.</p>
            </div>

            <div className="mb-8">
                <EventFilters
                    search={search} onSearch={v => { setSearch(v); setPage(1); }}
                    category={category} onCategory={c => { setCategory(c); setPage(1); }}
                />
            </div>

            {data && (
                <p className="text-sm text-muted-foreground mb-4">
                    Showing {data.events.length} of {data.total} events
                </p>
            )}

            <EventGrid events={data?.events ?? []} isLoading={isLoading} />

            <Pagination
                page={page}
                totalPages={data?.totalPages ?? 1}
                onPage={setPage}
            />
        </div>
    );
}
