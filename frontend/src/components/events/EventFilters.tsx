'use client';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';
import type { EventCategory } from '@/types';

const CATEGORIES: Array<EventCategory | 'all'> = ['all', 'hackathon', 'workshop', 'seminar', 'competition', 'meetup'];

interface EventFiltersProps {
    search: string;
    onSearch: (v: string) => void;
    category: EventCategory | 'all';
    onCategory: (c: EventCategory | 'all') => void;
}

export function EventFilters({ search, onSearch, category, onCategory }: EventFiltersProps) {
    return (
        <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                    type="text" placeholder="Search events..."
                    value={search} onChange={e => onSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
            </div>
            {/* Category pills */}
            <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat} onClick={() => onCategory(cat)}
                        className={cn(
                            'px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all',
                            category === cat ? 'gradient-primary text-white shadow-md' : 'border bg-card hover:bg-muted'
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>
        </div>
    );
}
