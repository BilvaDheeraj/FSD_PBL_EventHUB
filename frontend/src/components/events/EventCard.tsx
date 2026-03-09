'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Users } from 'lucide-react';
import { cn, formatDate, formatCurrency, getCategoryColor } from '@/lib/utils';
import { Badge } from '@/components/ui';
import type { Event } from '@/types';

interface EventCardProps {
    event: Event;
    className?: string;
}

export function EventCard({ event, className }: EventCardProps) {
    const registrations = event._count?.registrations ?? 0;
    const spotsLeft = event.maxParticipants - registrations;

    return (
        <Link href={`/events/${event.slug}`}>
            <div className={cn('rounded-2xl border bg-card card-hover overflow-hidden h-full flex flex-col group', className)}>
                {/* Banner */}
                <div className="relative h-48 bg-gradient-to-br from-violet-500 to-indigo-600 overflow-hidden">
                    {event.bannerUrl && (
                        <Image
                            src={event.bannerUrl} alt={event.title} fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <div className="absolute top-3 left-3">
                        <span className={cn('text-xs font-semibold px-3 py-1 rounded-full capitalize', getCategoryColor(event.category))}>
                            {event.category}
                        </span>
                    </div>
                    <div className="absolute top-3 right-3">
                        {event.isPaid
                            ? <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-500 text-white">{formatCurrency(event.ticketPrice)}</span>
                            : <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-sm">FREE</span>
                        }
                    </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-base mb-1 line-clamp-1 group-hover:text-primary transition-colors">{event.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{event.description}</p>

                    <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span className="truncate">{formatDate(event.date)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span className="truncate">{event.venue}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Users className="w-3.5 h-3.5" />
                            <span>{registrations}/{event.maxParticipants}</span>
                        </div>
                        <Badge variant={spotsLeft > 10 ? 'success' : spotsLeft > 0 ? 'warning' : 'error'}>
                            {spotsLeft > 0 ? `${spotsLeft} spots` : 'Full'}
                        </Badge>
                    </div>
                </div>
            </div>
        </Link>
    );
}

/* ─── Skeleton card for loading state ─── */
export function EventCardSkeleton() {
    return (
        <div className="rounded-2xl border bg-card overflow-hidden animate-pulse">
            <div className="h-48 bg-muted" />
            <div className="p-5 space-y-3">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-full" />
                <div className="h-3 bg-muted rounded w-2/3" />
                <div className="h-px bg-muted mt-4" />
                <div className="flex justify-between">
                    <div className="h-3 bg-muted rounded w-1/4" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                </div>
            </div>
        </div>
    );
}
