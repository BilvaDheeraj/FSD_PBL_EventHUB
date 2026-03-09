'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Sparkles, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { PermissionGuard } from '@/components/layout/PermissionGuard';

const CATEGORIES = ['workshop', 'hackathon', 'seminar', 'competition', 'meetup'];
const VISIBILITIES = [
    { id: 'public', label: 'Public', desc: 'Anyone can register' },
    { id: 'college_only', label: 'College Only', desc: 'Only your college students' },
    { id: 'invited', label: 'Invited Colleges', desc: 'Select specific colleges' },
];

function CreateEventContent() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [form, setForm] = useState({
        title: '', description: '', bannerUrl: '', category: 'workshop',
        date: '', endDate: '', venue: '', onlineLink: '',
        maxParticipants: 100, deadline: '',
        visibility: 'public', isPaid: false, ticketPrice: 0,
        invitedCollegeIds: [] as number[],
    });

    const { data: colleges = [] } = useQuery({
        queryKey: ['colleges'],
        queryFn: async () => { const { data } = await api.get('/api/colleges'); return data; },
    });

    const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

    const generateAI = async () => {
        if (!form.title.trim()) { toast.error('Enter an event title first'); return; }
        if (!form.category) { toast.error('Select a category first'); return; }
        setAiLoading(true);
        try {
            const { data } = await api.post(`/api/events/ai-description`, {
                title: form.title,
                category: form.category,
                venue: form.venue || 'the venue',   // venue optional at step 1
            });
            set('description', data.description);
            toast.success('AI description generated!');
        } catch { toast.error('AI generation failed. Check your OpenAI API key.'); }
        finally { setAiLoading(false); }
    };

    const handleSubmit = async () => {
        // Validate required fields before submitting
        if (!form.title.trim()) { toast.error('Event title is required'); setStep(1); return; }
        if (!form.category) { toast.error('Please select a category'); setStep(1); return; }
        if (!form.venue.trim()) { toast.error('Venue is required'); setStep(2); return; }
        if (!form.date) { toast.error('Event date is required'); setStep(2); return; }
        if (!form.deadline) { toast.error('Registration deadline is required'); setStep(2); return; }
        if (form.maxParticipants < 1) { toast.error('Max participants must be at least 1'); setStep(2); return; }
        if (form.isPaid && (!form.ticketPrice || form.ticketPrice < 1)) { toast.error('Please enter a valid ticket price'); setStep(3); return; }

        const deadline = new Date(form.deadline);
        const date = new Date(form.date);
        if (isNaN(deadline.getTime())) { toast.error('Registration deadline is invalid'); setStep(2); return; }
        if (isNaN(date.getTime())) { toast.error('Event date is invalid'); setStep(2); return; }
        if (deadline >= date) { toast.error('Registration deadline must be before the event date'); setStep(2); return; }

        setLoading(true);
        try {
            const { data } = await api.post('/api/events', form);
            toast.success('Event created successfully! 🎉');
            router.push(`/events/${data.slug}`);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to create event');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow";

    return (
        <div className="max-w-2xl mx-auto px-4 py-10">
            <div className="mb-8">
                <h1 className="text-3xl font-black">Create Event</h1>
                <p className="text-muted-foreground mt-1">Fill in the details to create your event.</p>
            </div>

            {/* Steps indicator */}
            <div className="flex items-center gap-2 mb-8">
                {['Basic Info', 'Details', 'Tickets & Visibility', 'Review'].map((label, i) => (
                    <div key={label} className="flex items-center gap-2 flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${step > i + 1 ? 'bg-green-500 text-white' : step === i + 1 ? 'gradient-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                            {step > i + 1 ? <Check className="w-4 h-4" /> : i + 1}
                        </div>
                        <span className={`text-xs font-medium truncate ${step === i + 1 ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</span>
                        {i < 3 && <div className="flex-1 h-px bg-border" />}
                    </div>
                ))}
            </div>

            <div className="border rounded-3xl bg-card p-8 shadow-lg space-y-5">
                {/* Step 1: Basic Info */}
                {step === 1 && (
                    <>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Event Title *</label>
                            <input className={inputClass} value={form.title} onChange={e => set('title', e.target.value)} placeholder="HackSphere 2026" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Category *</label>
                            <div className="grid grid-cols-3 gap-2">
                                {CATEGORIES.map(c => (
                                    <button key={c} type="button" onClick={() => set('category', c)}
                                        className={`py-2 rounded-xl border text-sm capitalize font-medium transition-all ${form.category === c ? 'border-primary bg-primary/5 text-primary' : 'hover:bg-muted'}`}>
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-sm font-semibold">Description *</label>
                                <button type="button" onClick={generateAI} disabled={aiLoading}
                                    className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-violet-100 text-violet-700 hover:bg-violet-200 transition-colors disabled:opacity-50">
                                    <Sparkles className="w-3 h-3" />{aiLoading ? 'Generating...' : 'AI Generate'}
                                </button>
                            </div>
                            <textarea className={`${inputClass} min-h-[120px] resize-none`} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe your event..." />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Banner Image URL</label>
                            <input className={inputClass} value={form.bannerUrl} onChange={e => set('bannerUrl', e.target.value)} placeholder="https://example.com/banner.jpg" />
                        </div>
                    </>
                )}

                {/* Step 2: Details */}
                {step === 2 && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-1.5">Start Date & Time *</label>
                                <input type="datetime-local" className={inputClass} value={form.date} onChange={e => set('date', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1.5">End Date & Time</label>
                                <input type="datetime-local" className={inputClass} value={form.endDate} onChange={e => set('endDate', e.target.value)} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Venue *</label>
                            <input className={inputClass} value={form.venue} onChange={e => set('venue', e.target.value)} placeholder="CSE Auditorium, Main Campus" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Online Link (optional)</label>
                            <input className={inputClass} value={form.onlineLink} onChange={e => set('onlineLink', e.target.value)} placeholder="https://meet.google.com/..." />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold mb-1.5">Max Participants *</label>
                                <input type="number" className={inputClass} value={form.maxParticipants} onChange={e => set('maxParticipants', Number(e.target.value))} min="1" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold mb-1.5">Registration Deadline *</label>
                                <input type="datetime-local" className={inputClass} value={form.deadline} onChange={e => set('deadline', e.target.value)} />
                            </div>
                        </div>
                    </>
                )}

                {/* Step 3: Tickets & Visibility */}
                {step === 3 && (
                    <>
                        <div>
                            <label className="block text-sm font-semibold mb-2">Ticket Type</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button type="button" onClick={() => set('isPaid', false)}
                                    className={`p-4 rounded-xl border text-left ${!form.isPaid ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                                    <p className="font-bold">Free Event</p>
                                    <p className="text-xs text-muted-foreground">Registration only</p>
                                </button>
                                <button type="button" onClick={() => set('isPaid', true)}
                                    className={`p-4 rounded-xl border text-left ${form.isPaid ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                                    <p className="font-bold">Paid Event</p>
                                    <p className="text-xs text-muted-foreground">Collect ticket payments</p>
                                </button>
                            </div>
                        </div>
                        {form.isPaid && (
                            <div>
                                <label className="block text-sm font-semibold mb-1.5">Ticket Price (₹) *</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₹</span>
                                    <input
                                        type="number"
                                        className={`${inputClass} pl-8`}
                                        value={form.ticketPrice || ''}
                                        onChange={e => set('ticketPrice', e.target.value === '' ? 0 : Number(e.target.value))}
                                        onFocus={e => { if (form.ticketPrice === 0) e.target.select(); }}
                                        min="1"
                                        placeholder="299"
                                    />
                                </div>
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-semibold mb-2">Event Visibility</label>
                            <div className="space-y-2">
                                {VISIBILITIES.map(v => (
                                    <button key={v.id} type="button" onClick={() => set('visibility', v.id)}
                                        className={`w-full p-3 rounded-xl border text-left flex items-center gap-3 ${form.visibility === v.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${form.visibility === v.id ? 'border-primary bg-primary' : 'border-muted-foreground'}`} />
                                        <div>
                                            <p className="text-sm font-semibold">{v.label}</p>
                                            <p className="text-xs text-muted-foreground">{v.desc}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                        {form.visibility === 'invited' && (
                            <div>
                                <label className="block text-sm font-semibold mb-2">Invited Colleges</label>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                                    {colleges.map((c: any) => (
                                        <label key={c.id} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-sm ${form.invitedCollegeIds.includes(c.id) ? 'border-primary bg-primary/5' : 'hover:bg-muted'}`}>
                                            <input type="checkbox" checked={form.invitedCollegeIds.includes(c.id)} onChange={e => {
                                                set('invitedCollegeIds', e.target.checked ? [...form.invitedCollegeIds, c.id] : form.invitedCollegeIds.filter((id: number) => id !== c.id));
                                            }} className="accent-primary" />
                                            {c.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Step 4: Review */}
                {step === 4 && (
                    <div className="space-y-4">
                        <h3 className="font-bold text-lg">Review your event</h3>
                        {[
                            ['Title', form.title], ['Category', form.category], ['Date', form.date],
                            ['Venue', form.venue], ['Max Participants', form.maxParticipants],
                            ['Ticket', form.isPaid ? `Paid — ₹${form.ticketPrice}` : 'Free'],
                            ['Visibility', form.visibility],
                        ].map(([label, value]) => value && (
                            <div key={String(label)} className="flex justify-between text-sm border-b pb-2">
                                <span className="text-muted-foreground">{label}</span>
                                <span className="font-semibold capitalize">{String(value)}</span>
                            </div>
                        ))}
                        {form.description && (
                            <div className="text-sm">
                                <span className="text-muted-foreground block mb-1">Description</span>
                                <p className="line-clamp-3 text-foreground">{form.description}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6">
                <button onClick={() => setStep(s => Math.max(1, s - 1))} disabled={step === 1}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-medium disabled:opacity-30 hover:bg-muted transition-colors">
                    <ChevronLeft className="w-4 h-4" />Back
                </button>
                {step < 4 ? (
                    <button onClick={() => setStep(s => Math.min(4, s + 1))}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold hover:opacity-90 transition-all shadow-md">
                        Next<ChevronRight className="w-4 h-4" />
                    </button>
                ) : (
                    <button onClick={handleSubmit} disabled={loading}
                        className="px-6 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all shadow-md">
                        {loading ? 'Creating...' : '🚀 Create Event'}
                    </button>
                )}
            </div>
        </div>
    );
}

export default function CreateEventPage() {
    return (
        <PermissionGuard roles={['organizer', 'admin']}>
            <CreateEventContent />
        </PermissionGuard>
    );
}
