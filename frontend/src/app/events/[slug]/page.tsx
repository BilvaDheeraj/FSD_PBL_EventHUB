'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate, formatCurrency, getCategoryColor, cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Calendar, MapPin, Users, Clock, Building2, Share2, ArrowLeft, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';

function CountdownTimer({ target }: { target: string }) {
    const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 });
    useEffect(() => {
        const update = () => {
            const diff = new Date(target).getTime() - Date.now();
            if (diff <= 0) return;
            setTime({ d: Math.floor(diff / 86400000), h: Math.floor((diff % 86400000) / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
        };
        update();
        const t = setInterval(update, 1000);
        return () => clearInterval(t);
    }, [target]);
    return (
        <div className="flex gap-3">
            {[['Days', time.d], ['Hrs', time.h], ['Min', time.m], ['Sec', time.s]].map(([label, val]) => (
                <div key={label as string} className="text-center">
                    <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white font-black text-xl shadow-lg">{String(val).padStart(2, '0')}</div>
                    <p className="text-xs text-muted-foreground mt-1">{label}</p>
                </div>
            ))}
        </div>
    );
}

export default function EventDetailPage() {
    const { slug } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const qc = useQueryClient();

    const { data: event, isLoading } = useQuery({
        queryKey: ['event', slug],
        queryFn: async () => { const { data } = await api.get(`/api/events/${slug}`); return data; },
    });

    const [registering, setRegistering] = useState(false);

    const handleRegister = async () => {
        if (!user) { router.push('/login'); return; }
        setRegistering(true);
        try {
            // Step 1: Create registration
            const { data: regData } = await api.post(`/api/events/${event.id}/register`);

            if (event.isPaid && regData.registration) {
                // Step 2: Create Razorpay order
                const { data: order } = await api.post('/api/payments/create-order', {
                    registrationId: regData.registration.id || regData.registration._id,
                });

                // Step 3: Launch Razorpay checkout
                await new Promise<void>((resolve, reject) => {
                    if (!(window as any).Razorpay) {
                        reject(new Error('Payment system is initializing. Please try again in a moment.'));
                        return;
                    }

                    const rzp = new (window as any).Razorpay({
                        key: order.keyId,
                        amount: order.amount,
                        currency: order.currency,
                        name: 'EventHub',
                        description: event.title,
                        order_id: order.orderId,
                        handler: async (response: any) => {
                            try {
                                await api.post('/api/payments/verify', {
                                    ...response,
                                    registrationId: regData.registration.id || regData.registration._id,
                                });
                                resolve();
                            } catch (e) { reject(e); }
                        },
                        prefill: { name: user.name, email: user.email },
                        theme: { color: '#7c3aed' },
                        modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
                    });

                    rzp.on('payment.failed', function (response: any) {
                        reject(new Error(response.error.description || 'Payment failed'));
                    });

                    rzp.open();
                });

                toast.success('🎉 Payment successful! Registration confirmed.');
            } else {
                toast.success(regData.status === 'waitlist'
                    ? 'Added to waitlist! You\'ll be notified if a spot opens.'
                    : '🎉 Registration confirmed! Check your email for your QR ticket.');
            }

            qc.invalidateQueries({ queryKey: ['event', slug] });
            qc.invalidateQueries({ queryKey: ['myRegistrations'] });
        } catch (err: any) {
            // Clean up incomplete registration if payment fails or is cancelled
            try {
                if (err?.message === 'Payment cancelled' || err?.message?.includes('Payment failed') || err?.message?.includes('initializing')) {
                    // Try to find and delete the incomplete registration so they can retry
                    await api.delete(`/api/events/${event.id}/register/cleanup`).catch(() => { });
                }
            } catch { }

            if (err?.message === 'Payment cancelled') {
                toast.error('Payment was cancelled. You can try again.');
            } else {
                toast.error(err?.response?.data?.message || err?.message || 'Registration failed');
            }
        } finally {
            setRegistering(false);
        }
    };

    const deleteEvent = useMutation({
        mutationFn: async () => api.delete(`/api/events/${event.id}`),
        onSuccess: () => { toast.success('Event deleted'); router.push('/events'); },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete event'),
    });

    const handleDelete = () => {
        if (window.confirm(`Delete "${event.title}"? This cannot be undone.`)) {
            deleteEvent.mutate();
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-5xl mx-auto px-4 py-10 animate-pulse">
                <div className="h-72 bg-muted rounded-3xl mb-8" />
                <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4"><div className="h-8 bg-muted rounded" /><div className="h-32 bg-muted rounded" /></div>
                    <div className="h-64 bg-muted rounded-2xl" />
                </div>
            </div>
        );
    }
    if (!event) return <div className="text-center py-20"><p>Event not found.</p><Link href="/events" className="text-primary">← Browse Events</Link></div>;

    const spotsLeft = event.maxParticipants - (event._count?.registrations || 0);
    const isPast = new Date(event.deadline) < new Date();

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <Link href="/events" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ArrowLeft className="w-4 h-4" /> Back to Events
                </Link>
                {(user?.role === 'admin' || user?.id === event.organizer?.id) && (
                    <button onClick={handleDelete} disabled={deleteEvent.isPending}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-destructive/40 text-destructive text-sm font-semibold hover:bg-destructive hover:text-white transition-all disabled:opacity-50">
                        <Trash2 className="w-4 h-4" />
                        {deleteEvent.isPending ? 'Deleting...' : 'Delete Event'}
                    </button>
                )}
            </div>

            {/* Banner */}
            <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden mb-8 bg-gradient-to-br from-violet-500 to-indigo-700 shadow-2xl">
                {event.bannerUrl && <Image src={event.bannerUrl} alt={event.title} fill className="object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                    <span className={cn('text-xs font-semibold px-3 py-1 rounded-full capitalize mb-3 inline-block', getCategoryColor(event.category))}>{event.category}</span>
                    <h1 className="text-3xl md:text-4xl font-black text-white">{event.title}</h1>
                </div>
                <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                    className="absolute top-4 right-4 p-2 rounded-lg glass text-white hover:bg-white/20 transition-colors">
                    <Share2 className="w-5 h-5" />
                </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Details */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        {[
                            { icon: Calendar, label: 'Date & Time', value: formatDate(event.date) },
                            { icon: MapPin, label: 'Venue', value: event.venue },
                            { icon: Users, label: 'Capacity', value: `${event.maxParticipants} participants` },
                            { icon: Clock, label: 'Deadline', value: formatDate(event.deadline) },
                        ].map(({ icon: Icon, label, value }) => (
                            <div key={label} className="flex items-start gap-3 p-4 rounded-xl bg-muted/50">
                                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <Icon className="w-4 h-4 text-primary" />
                                </div>
                                <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-semibold">{value}</p></div>
                            </div>
                        ))}
                    </div>

                    {/* Description */}
                    <div className="p-6 rounded-2xl border bg-card">
                        <h2 className="font-bold text-lg mb-3">About this Event</h2>
                        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{event.description}</p>
                    </div>

                    {/* Organizer */}
                    <div className="p-4 rounded-2xl border bg-card flex items-center gap-3">
                        <Building2 className="w-8 h-8 text-primary" />
                        <div>
                            <p className="text-xs text-muted-foreground">Organized by</p>
                            <p className="font-semibold">{event.organizer?.name}</p>
                            {event.college && <p className="text-xs text-muted-foreground">{event.college.name}</p>}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-4">
                    {/* Register Card */}
                    <div className="p-6 rounded-2xl border bg-card shadow-lg space-y-4 sticky top-20">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl font-black">{event.isPaid ? formatCurrency(event.ticketPrice) : 'FREE'}</span>
                            <span className={cn('text-xs px-3 py-1 rounded-full font-semibold',
                                spotsLeft > 10 ? 'bg-green-100 text-green-700' : spotsLeft > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                            )}>
                                {spotsLeft > 0 ? `${spotsLeft} spots left` : 'Full'}
                            </span>
                        </div>

                        {!isPast && new Date(event.date) > new Date() && (
                            <>
                                <p className="text-xs text-muted-foreground text-center">Event starts in</p>
                                <CountdownTimer target={event.date} />
                            </>
                        )}

                        {/* Progress bar */}
                        <div>
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                <span>{event._count?.registrations || 0} registered</span>
                                <span>{event.maxParticipants} max</span>
                            </div>
                            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                                <div className="h-full gradient-primary rounded-full transition-all"
                                    style={{ width: `${Math.min(100, ((event._count?.registrations || 0) / event.maxParticipants) * 100)}%` }} />
                            </div>
                        </div>

                        {user ? (
                            <button
                                onClick={handleRegister}
                                disabled={registering || isPast || spotsLeft === 0}
                                className="w-full py-3 rounded-xl gradient-primary text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                            >
                                {registering ? 'Processing...' : isPast ? 'Registration Closed' : spotsLeft === 0 ? 'Join Waitlist' : event.isPaid ? `Pay & Register` : 'Register Now'}
                            </button>
                        ) : (
                            <Link href="/login" className="block w-full py-3 rounded-xl gradient-primary text-white font-bold text-sm text-center hover:opacity-90 transition-all shadow-lg">
                                Sign in to Register
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
