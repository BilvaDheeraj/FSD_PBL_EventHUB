'use client';
import { Badge } from '@/components/ui';
import type { User } from '@/types';

interface UserTableProps {
    users: User[];
}

export function UserTable({ users }: UserTableProps) {
    return (
        <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full text-sm">
                <thead className="bg-muted/50">
                    <tr>
                        {['Name', 'Email', 'Role', 'College', 'Joined'].map(h => (
                            <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {users.map(u => (
                        <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-5 py-3 font-medium">{u.name}</td>
                            <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                            <td className="px-5 py-3">
                                <Badge variant={u.role === 'admin' ? 'error' : u.role === 'organizer' ? 'info' : 'default'} className="capitalize">
                                    {u.role}
                                </Badge>
                            </td>
                            <td className="px-5 py-3 text-muted-foreground">{u.college?.name ?? '—'}</td>
                            <td className="px-5 py-3 text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
