'use client';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { formatDate, formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import Link from 'next/link';
import { Calendar, MapPin, QrCode, X, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import Image from 'next/image';

export default function MyRegistrationsPage() {
    const [qrModal, setQrModal] = useState<any>(null);

    const { data: registrations = [], isLoading, refetch } = useQuery({
        queryKey: ['myRegistrations'],
        queryFn: async () => { const { data } = await api.get('/api/registrations/my'); return data; },
    });

    const cancel = useMutation({
        mutationFn: (id: number) => api.delete(`/api/registrations/${id}`),
        onSuccess: () => { toast.success('Registration cancelled'); refetch(); },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel'),
    });

    if (isLoading) return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <div className="h-8 w-48 bg-muted rounded animate-pulse mb-8" />
            {[1, 2, 3].map(i => <div key={i} className="h-40 bg-muted rounded-2xl mb-4 animate-pulse" />)}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            <h1 className="text-3xl font-black mb-2">My Registrations</h1>
            <p className="text-muted-foreground mb-8">All your event registrations in one place.</p>

            {registrations.length === 0 ? (
                <div className="text-center py-20 border rounded-2xl bg-muted/20">
                    <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-bold text-lg mb-2">No registrations yet</h3>
                    <p className="text-muted-foreground mb-4">Start exploring events and register for ones you like!</p>
                    <Link href="/events" className="px-6 py-3 rounded-xl gradient-primary text-white font-semibold text-sm">Browse Events</Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {registrations.map((reg: any) => (
                        <div key={reg.id} className="border rounded-2xl bg-card p-5 flex items-start gap-4 card-hover">
                            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex-shrink-0 overflow-hidden">
                                {reg.event.bannerUrl ? <Image src={reg.event.bannerUrl} alt="" width={80} height={80} className="object-cover w-full h-full" /> : null}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h3 className="font-bold text-base line-clamp-1">{reg.event.title}</h3>
                                        <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(reg.event.date)}</span>
                                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{reg.event.venue}</span>
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0 ${reg.status === 'going' ? 'bg-green-100 text-green-700' :
                                            reg.status === 'waitlist' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                        } capitalize`}>{reg.status}</span>
                                </div>
                                <div className="flex items-center gap-3 mt-3">
                                    <Link href={`/events/${reg.event.slug}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                                        <ExternalLink className="w-3 h-3" />View Event
                                    </Link>
                                    {reg.status === 'going' && reg.ticket && (
                                        <button onClick={() => setQrModal(reg)} className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                                            <QrCode className="w-3 h-3" />Show Ticket
                                        </button>
                                    )}
                                    {reg.status !== 'cancelled' && (
                                        <button onClick={() => cancel.mutate(reg.id)} disabled={cancel.isPending}
                                            className="text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors">
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* QR Modal */}
            {qrModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setQrModal(null)}>
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                    <div className="relative bg-card rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-fade-in" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setQrModal(null)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                            <X className="w-5 h-5" />
                        </button>
                        <div className="text-center">
                            <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
                                <QrCode className="w-6 h-6 text-white" />
                            </div>
                            <h2 className="font-black text-xl mb-1">Your Ticket</h2>
                            <p className="text-sm text-muted-foreground mb-6">{qrModal.event.title}</p>
                            <div className="p-4 bg-white rounded-2xl inline-block mb-4 shadow-lg">
                                <QRCodeSVG value={qrModal.ticket?.qrData || ''} size={200} />
                            </div>
                            <p className="text-xs text-muted-foreground">Show this QR code at the entrance</p>
                            <div className="mt-4 text-xs text-muted-foreground space-y-1">
                                <p>📅 {formatDate(qrModal.event.date)}</p>
                                <p>📍 {qrModal.event.venue}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
