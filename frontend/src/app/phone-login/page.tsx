'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Phone, ArrowLeft, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Cookies from 'js-cookie';

export default function PhoneLoginPage() {
    const router = useRouter();
    const { user, refetchUser } = useAuth();
    const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [collegeId, setCollegeId] = useState<number | null>(null);
    const [colleges, setColleges] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [devOtp, setDevOtp] = useState(''); // shown in dev mode

    useEffect(() => {
        if (user) router.push('/');
        api.get('/api/colleges').then(r => setColleges(r.data)).catch(() => { });
    }, [user]);

    useEffect(() => {
        if (countdown <= 0) return;
        const t = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [countdown]);

    const sendOTP = async () => {
        const normalized = phone.replace(/[^0-9+]/g, '');
        if (normalized.length < 10) { toast.error('Enter a valid phone number'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/api/auth/send-otp', { phone: normalized });
            toast.success('OTP sent! Check your phone or email.');
            if (data.dev) { setDevOtp(data.dev); toast.info(`Dev mode OTP: ${data.dev}`, { duration: 30000 }); }
            setStep('otp');
            setCountdown(60);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setLoading(false);
        }
    };

    const verifyOTP = async () => {
        if (otp.length !== 6) { toast.error('Enter the 6-digit OTP'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/api/auth/verify-otp', {
                phone: phone.replace(/[^0-9+]/g, ''),
                otp,
                name: name || undefined,
                collegeId: collegeId || undefined,
            });
            Cookies.set('access_token', data.access, { expires: 1 });
            Cookies.set('refresh_token', data.refresh, { expires: 7 });
            await refetchUser();
            toast.success('Welcome to EventHub! 🎉');
            router.push('/');
        } catch (err: any) {
            const msg = err.response?.data?.message || '';
            if (msg.includes('Name is required')) {
                setStep('name');
            } else {
                toast.error(msg || 'Invalid OTP');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
        if (e.key === 'Enter') action();
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-950 via-indigo-950 to-black" />
            <div className="absolute top-20 left-20 w-80 h-80 rounded-full bg-violet-500/20 blur-3xl animate-pulse" />
            <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl animate-pulse" />

            <div className="relative z-10 w-full max-w-md">
                <Link href="/login" className="flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors text-sm">
                    <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>

                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center">
                            <Phone className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-2xl font-black text-white">Phone Login</h1>
                    </div>
                    <p className="text-white/60 text-sm mb-8">
                        {step === 'phone' && 'Enter your mobile number to receive an OTP'}
                        {step === 'otp' && `Enter the 6-digit OTP sent to ${phone}`}
                        {step === 'name' && 'Almost there! Just a few more details'}
                    </p>

                    {/* Step indicators */}
                    <div className="flex items-center gap-2 mb-8">
                        {['phone', 'otp'].map((s, i) => (
                            <div key={s} className="flex items-center gap-2 flex-1">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${step === s ? 'bg-violet-500 text-white' :
                                        (step === 'otp' && s === 'phone') || (step === 'name') ? 'bg-green-500 text-white' :
                                            'bg-white/10 text-white/40'
                                    }`}>
                                    {((step === 'otp' && s === 'phone') || step === 'name') ? <Check className="w-3 h-3" /> : i + 1}
                                </div>
                                {i < 1 && <div className="flex-1 h-px bg-white/20" />}
                            </div>
                        ))}
                    </div>

                    {step === 'phone' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-white/80 mb-2">Phone Number</label>
                                <div className="flex gap-2">
                                    <span className="flex items-center px-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm">+91</span>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={e => setPhone(e.target.value)}
                                        onKeyDown={e => handleKeyDown(e, sendOTP)}
                                        placeholder="9876543210"
                                        maxLength={10}
                                        className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm"
                                    />
                                </div>
                            </div>
                            <button onClick={sendOTP} disabled={loading}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg">
                                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending OTP...</> : 'Send OTP'}
                            </button>
                        </div>
                    )}

                    {step === 'otp' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-white/80 mb-2">Enter OTP</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    onKeyDown={e => handleKeyDown(e, verifyOTP)}
                                    placeholder="• • • • • •"
                                    maxLength={6}
                                    className="w-full px-4 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-violet-400 text-center text-2xl font-black tracking-widest"
                                />
                                {devOtp && (
                                    <p className="text-xs text-yellow-400 mt-2 text-center">Dev OTP: <strong>{devOtp}</strong></p>
                                )}
                            </div>
                            <button onClick={verifyOTP} disabled={loading || otp.length < 6}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg">
                                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</> : 'Verify OTP ✓'}
                            </button>
                            <button
                                onClick={() => { if (countdown <= 0) sendOTP(); }}
                                disabled={countdown > 0 || loading}
                                className="w-full text-sm text-white/50 hover:text-white/80 disabled:cursor-not-allowed transition-colors"
                            >
                                {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                            </button>
                        </div>
                    )}

                    {step === 'name' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-white/80 mb-2">Your Name *</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)}
                                    placeholder="Surya Akshaj"
                                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-white/80 mb-2">College</label>
                                <select value={collegeId ?? ''} onChange={e => setCollegeId(e.target.value ? Number(e.target.value) : null)}
                                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm">
                                    <option value="" className="bg-gray-900">Select your college</option>
                                    {colleges.map((c: any) => (
                                        <option key={c.id} value={c.id} className="bg-gray-900">{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <button onClick={verifyOTP} disabled={loading || !name.trim()}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg">
                                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</> : 'Create Account 🚀'}
                            </button>
                        </div>
                    )}
                </div>

                <p className="text-center text-white/40 text-sm mt-6">
                    Prefer email?{' '}
                    <Link href="/login" className="text-violet-400 hover:text-violet-300 font-semibold">Login with email</Link>
                </p>
            </div>
        </div>
    );
}
