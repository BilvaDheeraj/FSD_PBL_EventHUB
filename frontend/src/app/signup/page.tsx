'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { Calendar, Eye, EyeOff, Building2 } from 'lucide-react';

const ROLES = [
    { id: 'participant', label: 'Participant', desc: 'Browse and register for events' },
    { id: 'organizer', label: 'Organizer', desc: 'Create and manage events' },
];

export default function SignupPage() {
    const router = useRouter();
    const { refetchUser, setUser } = useAuth();
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'participant', collegeId: '' });
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [colleges, setColleges] = useState<{ id: number; name: string; city?: string }[]>([]);

    useEffect(() => {
        api.get('/api/colleges').then(r => setColleges(r.data)).catch(() => { });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
        if (!form.collegeId) { toast.error('Please select your college'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/api/auth/register', {
                ...form,
                collegeId: Number(form.collegeId),
            });
            Cookies.set('access_token', data.access, { expires: 1 });
            Cookies.set('refresh_token', data.refresh, { expires: 7 });
            setUser(data.user);
            await refetchUser();
            toast.success('Account created! Welcome to EventHub 🎉');
            router.push('/events');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-slate-900 dark:via-background dark:to-slate-900">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-xl">
                        <Calendar className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-3xl font-black">Create account</h1>
                    <p className="text-muted-foreground mt-1">Join the EventHub community</p>
                </div>

                <div className="bg-card border rounded-3xl p-8 shadow-2xl shadow-violet-100/50 dark:shadow-none">
                    {/* Google */}
                    <button onClick={() => window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border hover:bg-muted transition-colors font-medium text-sm mb-6">
                        <svg viewBox="0 0 24 24" className="w-5 h-5"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                        Continue with Google
                    </button>
                    <div className="flex items-center gap-3 mb-6"><div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground">or</span><div className="flex-1 h-px bg-border" /></div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Role selector */}
                        <div>
                            <label className="block text-sm font-medium mb-2">I am a...</label>
                            <div className="grid grid-cols-2 gap-2">
                                {ROLES.map(r => (
                                    <button key={r.id} type="button" onClick={() => setForm(f => ({ ...f, role: r.id }))}
                                        className={`p-3 rounded-xl border text-left transition-all ${form.role === r.id ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-muted'}`}>
                                        <p className="text-sm font-semibold">{r.label}</p>
                                        <p className="text-xs text-muted-foreground">{r.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* College selector — shown first before personal details */}
                        <div>
                            <label className="block text-sm font-medium mb-1.5">
                                <Building2 className="w-4 h-4 inline mr-1 text-primary" />
                                Your College <span className="text-destructive">*</span>
                            </label>
                            <select
                                value={form.collegeId}
                                onChange={e => setForm(f => ({ ...f, collegeId: e.target.value }))}
                                required
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                                <option value="">— Select your college —</option>
                                {colleges.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}{c.city ? ` (${c.city})` : ''}</option>
                                ))}
                            </select>
                            {colleges.length === 0 && (
                                <p className="text-xs text-muted-foreground mt-1">Loading colleges...</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1.5">Full Name</label>
                            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required
                                placeholder="Alex Johnson"
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1.5">Email</label>
                            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1.5">Password</label>
                            <div className="relative">
                                <input type={show ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={8}
                                    placeholder="Min. 8 characters"
                                    className="w-full px-4 py-3 pr-11 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-3 rounded-xl gradient-primary text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-60 shadow-lg mt-2">
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>
                    </form>
                    <p className="text-center text-sm text-muted-foreground mt-6">
                        Already have an account? <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
