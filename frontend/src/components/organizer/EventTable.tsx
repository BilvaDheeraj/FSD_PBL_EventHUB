'use client';
import Link from 'next/link';
import { Eye, Download, Pencil } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui';
import type { Event } from '@/types';

interface OrganizerEventTableProps {
    events: Event[];
    onExport: (eventId: number) => void;
}

export function OrganizerEventTable({ events, onExport }: OrganizerEventTableProps) {
    if (!events.length) return (
        <div className="text-center py-16 text-muted-foreground">
            <p className="text-sm">No events yet. <Link href="/create" className="text-primary font-semibold hover:underline">Create your first one →</Link></p>
        </div>
    );

    return (
        <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                    <tr>
                        {['Event', 'Date', 'Category', 'Registered', 'Revenue', 'Actions'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {events.map(e => {
                        const regs = e._count?.registrations ?? 0;
                        const revenue = e.isPaid ? regs * e.ticketPrice : 0;
                        return (
                            <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                                <td className="px-5 py-4">
                                    <p className="font-semibold line-clamp-1 max-w-[200px]">{e.title}</p>
                                    <Badge variant={e.isActive ? 'success' : 'error'} className="mt-1">{e.isActive ? 'Active' : 'Inactive'}</Badge>
                                </td>
                                <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">
                                    {new Date(e.date).toLocaleDateString('en-IN')}
                                </td>
                                <td className="px-5 py-4 capitalize text-muted-foreground">{e.category}</td>
                                <td className="px-5 py-4">{regs} / {e.maxParticipants}</td>
                                <td className="px-5 py-4">{revenue > 0 ? formatCurrency(revenue) : '—'}</td>
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-1">
                                        <Link href={`/events/${e.slug}`} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="View">
                                            <Eye className="w-4 h-4" />
                                        </Link>
                                        <button onClick={() => onExport(e.id)} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground" title="Export CSV">
                                            <Download className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
