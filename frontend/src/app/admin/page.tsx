'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { useState } from 'react';
import { Shield, Users, Calendar, Building2, Trash2, Plus } from 'lucide-react';
import { PermissionGuard } from '@/components/layout/PermissionGuard';

function AdminContent() {
    const { user } = useAuth();
    const qc = useQueryClient();
    const [tab, setTab] = useState<'analytics' | 'colleges' | 'users' | 'events'>('analytics');
    const [newCollege, setNewCollege] = useState({ name: '', domain: '', city: '' });


    const { data: analytics } = useQuery({ queryKey: ['adminAnalytics'], queryFn: async () => { const { data } = await api.get('/api/admin/analytics'); return data; } });
    const { data: colleges = [] } = useQuery({ queryKey: ['adminColleges'], queryFn: async () => { const { data } = await api.get('/api/colleges'); return data; } });
    const { data: users = [] } = useQuery({ queryKey: ['adminUsers'], queryFn: async () => { const { data } = await api.get('/api/admin/users'); return data; } });
    const { data: events = [] } = useQuery({ queryKey: ['adminEvents'], queryFn: async () => { const { data } = await api.get('/api/admin/events'); return data; } });

    const createCollege = useMutation({
        mutationFn: () => api.post('/api/colleges', newCollege),
        onSuccess: () => { toast.success('College added'); qc.invalidateQueries({ queryKey: ['adminColleges'] }); setNewCollege({ name: '', domain: '', city: '' }); },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed'),
    });

    const removeEvent = useMutation({
        mutationFn: (id: number) => api.delete(`/api/admin/events/${id}`),
        onSuccess: () => { toast.success('Event removed'); qc.invalidateQueries({ queryKey: ['adminEvents'] }); },
    });

    const TABS = [
        { id: 'analytics', label: 'Overview', icon: Shield },
        { id: 'colleges', label: 'Colleges', icon: Building2 },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'events', label: 'Events', icon: Calendar },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center"><Shield className="w-4 h-4 text-red-600" /></div>
                    <h1 className="text-3xl font-black">Admin Panel</h1>
                </div>
                <p className="text-muted-foreground">Platform administration and management.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b mb-8">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button key={id} onClick={() => setTab(id as any)}
                        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                        <Icon className="w-4 h-4" />{label}
                    </button>
                ))}
            </div>

            {/* Analytics */}
            {tab === 'analytics' && analytics && (
                <div className="space-y-6">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Users', value: analytics.totalUsers, color: 'text-blue-600 bg-blue-100' },
                            { label: 'Active Events', value: analytics.totalEvents, color: 'text-violet-600 bg-violet-100' },
                            { label: 'Total Registrations', value: analytics.totalRegistrations, color: 'text-green-600 bg-green-100' },
                            { label: 'Colleges', value: analytics.totalColleges, color: 'text-orange-600 bg-orange-100' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className="rounded-2xl border bg-card p-5">
                                <p className="text-3xl font-black">{value}</p>
                                <p className="text-sm text-muted-foreground mt-1">{label}</p>
                            </div>
                        ))}
                    </div>
                    <div className="rounded-2xl border bg-card p-6">
                        <h2 className="font-bold text-lg mb-4">Recent Events</h2>
                        <div className="space-y-2">
                            {analytics.recentEvents?.map((e: any) => (
                                <div key={e.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                    <div><p className="font-semibold text-sm">{e.title}</p><p className="text-xs text-muted-foreground">by {e.organizer?.name}</p></div>
                                    <span className="text-sm font-semibold">{e._count?.registrations} regs</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Colleges */}
            {tab === 'colleges' && (
                <div className="space-y-6">
                    <div className="rounded-2xl border bg-card p-6">
                        <h2 className="font-bold text-lg mb-4">Add College</h2>
                        <div className="grid sm:grid-cols-3 gap-3">
                            {['name', 'domain', 'city'].map(field => (
                                <input key={field} className="px-4 py-2.5 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 capitalize"
                                    placeholder={field === 'domain' ? 'Domain (e.g. iit.ac.in)' : field.charAt(0).toUpperCase() + field.slice(1)}
                                    value={(newCollege as any)[field]} onChange={e => setNewCollege(f => ({ ...f, [field]: e.target.value }))} />
                            ))}
                        </div>
                        <button onClick={() => createCollege.mutate()} disabled={!newCollege.name || createCollege.isPending}
                            className="mt-3 flex items-center gap-2 px-5 py-2 rounded-xl gradient-primary text-white text-sm font-bold disabled:opacity-50">
                            <Plus className="w-4 h-4" />Add College
                        </button>
                    </div>
                    <div className="rounded-2xl border bg-card overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50"><tr>{['Name', 'Domain', 'City'].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y">
                                {colleges.map((c: any) => (
                                    <tr key={c.id} className="hover:bg-muted/30">
                                        <td className="px-5 py-3 font-medium">{c.name}</td>
                                        <td className="px-5 py-3 text-muted-foreground">{c.domain || '—'}</td>
                                        <td className="px-5 py-3 text-muted-foreground">{c.city || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Users */}
            {tab === 'users' && (
                <div className="rounded-2xl border bg-card overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50"><tr>{['Name', 'Email', 'Role', 'College', 'Joined'].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>)}</tr></thead>
                        <tbody className="divide-y">
                            {users.map((u: any) => (
                                <tr key={u.id} className="hover:bg-muted/30">
                                    <td className="px-5 py-3 font-medium">{u.name}</td>
                                    <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                                    <td className="px-5 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${u.role === 'admin' ? 'bg-red-100 text-red-700' : u.role === 'organizer' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span></td>
                                    <td className="px-5 py-3 text-muted-foreground">{u.college?.name || '—'}</td>
                                    <td className="px-5 py-3 text-muted-foreground text-xs">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Events */}
            {tab === 'events' && (
                <div className="rounded-2xl border bg-card overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50"><tr>{['Event', 'Organizer', 'Regs', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>)}</tr></thead>
                        <tbody className="divide-y">
                            {events.map((e: any) => (
                                <tr key={e.id} className="hover:bg-muted/30">
                                    <td className="px-5 py-3"><p className="font-medium line-clamp-1">{e.title}</p><p className="text-xs text-muted-foreground capitalize">{e.category}</p></td>
                                    <td className="px-5 py-3 text-muted-foreground">{e.organizer?.name}</td>
                                    <td className="px-5 py-3">{e._count?.registrations}</td>
                                    <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${e.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{e.isActive ? 'Active' : 'Removed'}</span></td>
                                    <td className="px-5 py-3">
                                        {e.isActive && <button onClick={() => removeEvent.mutate(e.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors" title="Remove"><Trash2 className="w-4 h-4" /></button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default function AdminPage() {
    return (
        <PermissionGuard roles={['admin']}>
            <AdminContent />
        </PermissionGuard>
    );
}
