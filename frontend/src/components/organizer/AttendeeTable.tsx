'use client';
import { Badge } from '@/components/ui';
import type { Registration } from '@/types';
import { formatDate } from '@/lib/utils';

interface AttendeeTableProps {
    registrations: Registration[];
}

export function AttendeeTable({ registrations }: AttendeeTableProps) {
    if (!registrations.length) return (
        <p className="text-center py-10 text-sm text-muted-foreground">No registrations yet.</p>
    );

    return (
        <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                    <tr>
                        {['Name', 'Email', 'College', 'Status', 'Registered', 'Attended'].map(h => (
                            <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {registrations.map(reg => (
                        <tr key={reg.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 font-medium">{reg.user?.name}</td>
                            <td className="px-4 py-3 text-muted-foreground">{reg.user?.email}</td>
                            <td className="px-4 py-3 text-muted-foreground">{reg.user?.college?.name ?? '—'}</td>
                            <td className="px-4 py-3">
                                <Badge variant={reg.status === 'going' ? 'success' : reg.status === 'waitlist' ? 'warning' : 'error'} className="capitalize">
                                    {reg.status}
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(reg.createdAt)}</td>
                            <td className="px-4 py-3">
                                <Badge variant={reg.ticket?.isUsed ? 'success' : 'default'}>{reg.ticket?.isUsed ? 'Yes' : 'No'}</Badge>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
