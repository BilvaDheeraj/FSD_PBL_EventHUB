'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';
import { Calendar, Eye, EyeOff, Phone } from 'lucide-react';
import Cookies from 'js-cookie';

export default function LoginPage() {
    const { login, refetchUser } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            toast.success('Welcome back!');
            router.push('/events');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = () => { window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`; };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-slate-900 dark:via-background dark:to-slate-900">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-xl">
                        <Calendar className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-3xl font-black">Welcome back</h1>
                    <p className="text-muted-foreground mt-1">Sign in to your EventHub account</p>
                </div>

                {/* Card */}
                <div className="bg-card border rounded-3xl p-8 shadow-2xl shadow-violet-100/50 dark:shadow-none">
                    {/* Google OAuth */}
                    <button onClick={handleGoogle}
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border hover:bg-muted transition-colors font-medium text-sm mb-3">
                        <svg viewBox="0 0 24 24" className="w-5 h-5"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                        Continue with Google
                    </button>

                    <Link href="/phone-login"
                        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border hover:bg-muted transition-colors font-medium text-sm mb-6 text-foreground">
                        <Phone className="w-5 h-5 text-violet-600" />
                        Continue with Phone / OTP
                    </Link>

                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex-1 h-px bg-border" /><span className="text-xs text-muted-foreground">or sign in with email</span><div className="flex-1 h-px bg-border" />
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1.5">Email</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                                placeholder="you@example.com"
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1.5">Password</label>
                            <div className="relative">
                                <input type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 pr-11 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-3 rounded-xl gradient-primary text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-60 shadow-lg shadow-violet-200 dark:shadow-none mt-2">
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-muted-foreground mt-6">
                        No account? <Link href="/signup" className="text-primary font-semibold hover:underline">Create one</Link>
                    </p>
                </div>

                {/* Dev hint */}
                <div className="mt-6 p-4 rounded-xl bg-muted/50 text-xs text-muted-foreground text-center space-y-1">
                    <p className="font-semibold">Demo credentials:</p>
                    <p>Admin: admin@eventhub.com / admin123</p>
                    <p>Organizer: organizer@iit.ac.in / org123</p>
                    <p>Student: student@bits.ac.in / user123</p>
                </div>
            </div>
        </div>
    );
}
