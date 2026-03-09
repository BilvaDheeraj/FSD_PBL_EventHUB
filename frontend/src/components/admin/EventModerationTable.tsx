'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { toast } from 'sonner';
import { Badge } from '@/components/ui';
import { Trash2, Eye } from 'lucide-react';
import Link from 'next/link';
import type { Event } from '@/types';

interface EventModerationTableProps {
    events: Event[];
}

export function EventModerationTable({ events }: EventModerationTableProps) {
    const qc = useQueryClient();
    const remove = useMutation({
        mutationFn: (id: number) => api.delete(`/api/admin/events/${id}`),
        onSuccess: () => { toast.success('Event removed'); qc.invalidateQueries({ queryKey: ['adminEvents'] }); },
        onError: (err: any) => toast.error(err.response?.data?.message ?? 'Failed'),
    });

    return (
        <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                    <tr>
                        {['Event', 'Organizer', 'College', 'Registrations', 'Status', 'Actions'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {events.map(e => (
                        <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-5 py-3">
                                <p className="font-semibold line-clamp-1 max-w-[180px]">{e.title}</p>
                                <p className="text-xs text-muted-foreground capitalize">{e.category}</p>
                            </td>
                            <td className="px-5 py-3 text-muted-foreground">{e.organizer?.name}</td>
                            <td className="px-5 py-3 text-muted-foreground">{e.college?.name ?? '—'}</td>
                            <td className="px-5 py-3">{e._count?.registrations ?? 0}</td>
                            <td className="px-5 py-3">
                                <Badge variant={e.isActive ? 'success' : 'error'}>{e.isActive ? 'Active' : 'Removed'}</Badge>
                            </td>
                            <td className="px-5 py-3">
                                <div className="flex items-center gap-1">
                                    <Link href={`/events/${e.slug}`} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                                        <Eye className="w-4 h-4" />
                                    </Link>
                                    {e.isActive && (
                                        <button onClick={() => remove.mutate(e.id)} disabled={remove.isPending}
                                            className="p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-muted-foreground">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
