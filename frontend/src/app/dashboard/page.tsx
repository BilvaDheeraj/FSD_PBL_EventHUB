'use client';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { Plus, Users, DollarSign, Calendar, Download, BarChart3, Eye, ScanLine } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PermissionGuard } from '@/components/layout/PermissionGuard';

function DashboardContent() {
    const { user } = useAuth();


    const { data: events = [], isLoading } = useQuery({
        queryKey: ['myEvents'],
        queryFn: async () => { const { data } = await api.get('/api/events?limit=50'); return data.events?.filter((e: any) => e.organizerId?.id === user?.id || e.organizer?.id === user?.id) || []; },
        enabled: !!user,
    });

    const totalReg = events.reduce((s: number, e: any) => s + (e._count?.registrations || 0), 0);
    const totalRevenue = events.reduce((s: number, e: any) => s + (e.isPaid ? (e._count?.registrations || 0) * e.ticketPrice : 0), 0);

    const chartData = events.slice(0, 6).map((e: any) => ({
        name: e.title.substring(0, 12) + '...',
        registrations: e._count?.registrations || 0,
    }));

    const handleExport = async (eventId: number) => {
        const res = await api.get(`/api/events/${eventId}/export`, { responseType: 'blob' });
        const url = window.URL.createObjectURL(res.data);
        const a = document.createElement('a');
        a.href = url; a.download = `event-${eventId}-attendees.csv`; a.click();
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black">Dashboard</h1>
                    <p className="text-muted-foreground">Welcome back, {user?.name?.split(' ')[0]}</p>
                </div>
                <Link href="/create" className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold hover:opacity-90 transition-all shadow-lg">
                    <Plus className="w-4 h-4" />New Event
                </Link>
            </div>

            {/* Stats */}
            <div className="grid sm:grid-cols-3 gap-4 mb-8">
                {[
                    { label: 'Total Events', value: events.length, icon: Calendar, color: 'text-violet-600 bg-violet-100' },
                    { label: 'Total Registrations', value: totalReg, icon: Users, color: 'text-blue-600 bg-blue-100' },
                    { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'text-green-600 bg-green-100' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="rounded-2xl border bg-card p-5 flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                            <Icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-2xl font-black">{value}</p>
                            <p className="text-sm text-muted-foreground">{label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Chart */}
            {chartData.length > 0 && (
                <div className="rounded-2xl border bg-card p-6 mb-8">
                    <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" />Registrations by Event</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Bar dataKey="registrations" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Events Table */}
            <div className="rounded-2xl border bg-card overflow-hidden">
                <div className="p-5 border-b">
                    <h2 className="font-bold text-lg">Your Events</h2>
                </div>
                {isLoading ? (
                    <div className="p-8 text-center text-muted-foreground">Loading...</div>
                ) : events.length === 0 ? (
                    <div className="p-12 text-center">
                        <Calendar className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                        <p className="font-semibold mb-1">No events yet</p>
                        <p className="text-sm text-muted-foreground mb-4">Create your first event to get started.</p>
                        <Link href="/create" className="px-4 py-2 text-sm font-semibold rounded-lg gradient-primary text-white">Create Event</Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50">
                                <tr>
                                    {['Event', 'Date', 'Registrations', 'Revenue', 'Actions'].map(h => (
                                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {events.map((e: any) => (
                                    <tr key={e.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-5 py-4">
                                            <p className="font-semibold line-clamp-1">{e.title}</p>
                                            <p className="text-xs text-muted-foreground capitalize">{e.category}</p>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">{new Date(e.date).toLocaleDateString('en-IN')}</td>
                                        <td className="px-5 py-4">{e._count?.registrations || 0} / {e.maxParticipants}</td>
                                        <td className="px-5 py-4">{e.isPaid ? formatCurrency((e._count?.registrations || 0) * e.ticketPrice) : '—'}</td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <Link href={`/events/${e.slug}`} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="View"><Eye className="w-4 h-4" /></Link>
                                                <Link href={`/events/${e.slug}/scan`} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-violet-600" title="Scan QR tickets"><ScanLine className="w-4 h-4" /></Link>
                                                <button onClick={() => handleExport(e.id)} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="Export CSV"><Download className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function DashboardPage() {
    return (
        <PermissionGuard roles={['organizer', 'admin']}>
            <DashboardContent />
        </PermissionGuard>
    );
}
