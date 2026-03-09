'use client';
import { EventCard, EventCardSkeleton } from './EventCard';
import { Calendar } from 'lucide-react';
import type { Event } from '@/types';

interface EventGridProps {
    events: Event[];
    isLoading?: boolean;
    emptyMessage?: string;
}

export function EventGrid({ events, isLoading, emptyMessage = 'No events found.' }: EventGridProps) {
    if (isLoading) {
        return (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => <EventCardSkeleton key={i} />)}
            </div>
        );
    }

    if (!events?.length) {
        return (
            <div className="text-center py-24 border-2 border-dashed rounded-3xl">
                <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-bold text-lg mb-1">No events here yet</h3>
                <p className="text-sm text-muted-foreground">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => <EventCard key={event.id} event={event} />)}
        </div>
    );
}

/* ─── Pagination controls ─────────────────────────────────── */
interface PaginationProps {
    page: number;
    totalPages: number;
    onPage: (p: number) => void;
}

export function Pagination({ page, totalPages, onPage }: PaginationProps) {
    if (totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-center gap-2 mt-12">
            <button onClick={() => onPage(page - 1)} disabled={page <= 1}
                className="px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors">
                ← Prev
            </button>
            <span className="px-4 py-2 text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <button onClick={() => onPage(page + 1)} disabled={page >= totalPages}
                className="px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors">
                Next →
            </button>
        </div>
    );
}
