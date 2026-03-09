'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import api from '@/lib/api';
import { CheckCircle2, XCircle, Camera, ArrowLeft, Users, ScanLine } from 'lucide-react';
import Link from 'next/link';

type ScanResult = {
    success: boolean;
    message: string;
    attendee?: { name: string; email: string };
    alreadyUsed?: boolean;
    scannedAt?: string;
};

export default function ScanPage() {
    const { slug } = useParams();
    const router = useRouter();
    const { user, loading } = useAuth();
    const scannerRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [scanCount, setScanCount] = useState(0);
    const [error, setError] = useState('');
    const lastScan = useRef('');
    const cooldown = useRef(false);

    // Auth guard
    useEffect(() => {
        if (!loading && (!user || (user.role !== 'organizer' && user.role !== 'admin'))) {
            router.push('/');
        }
    }, [user, loading]);

    const handleScan = useCallback(async (qrData: string) => {
        // Debounce — same QR within 3s = ignore
        if (cooldown.current || qrData === lastScan.current) return;
        lastScan.current = qrData;
        cooldown.current = true;
        setTimeout(() => { cooldown.current = false; }, 3000);

        try {
            const { data } = await api.post(`/api/events/${slug}/scan`, { qrData });
            setResult(data);
            setScanCount(c => c + 1);
        } catch (err: any) {
            const errData = err.response?.data;
            setResult({
                success: false,
                message: errData?.message || 'Scan failed',
                alreadyUsed: errData?.alreadyUsed,
                attendee: errData?.attendee,
                scannedAt: errData?.scannedAt,
            });
            setScanCount(c => c + 1);
        }
    }, [slug]);

    const startScanner = async () => {
        if (scanning) return;
        setError('');
        setResult(null);
        try {
            const { Html5Qrcode } = await import('html5-qrcode');
            const qr = new Html5Qrcode('qr-reader');
            scannerRef.current = qr;

            await qr.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 250, height: 250 } },
                (decodedText) => { handleScan(decodedText); },
                () => { }
            );
            setScanning(true);
        } catch (e: any) {
            setError('Camera access denied or not available. Please allow camera permissions.');
        }
    };

    const stopScanner = async () => {
        if (scannerRef.current) {
            try { await scannerRef.current.stop(); } catch { }
            scannerRef.current = null;
        }
        setScanning(false);
    };

    useEffect(() => () => { stopScanner(); }, []);

    const clearResult = () => { setResult(null); lastScan.current = ''; };

    if (loading) return null;

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Header */}
            <div className="bg-gray-900 border-b border-gray-800 px-4 py-4">
                <div className="max-w-lg mx-auto flex items-center justify-between">
                    <Link href="/dashboard" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm">
                        <ArrowLeft className="w-4 h-4" /> Dashboard
                    </Link>
                    <div className="flex items-center gap-2">
                        <ScanLine className="w-5 h-5 text-violet-400" />
                        <span className="font-bold">QR Check-In</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-400">
                        <Users className="w-4 h-4" />
                        <span>{scanCount} scanned</span>
                    </div>
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 py-8 space-y-6">
                {/* Scanner viewport */}
                <div className="relative rounded-3xl overflow-hidden bg-gray-900 border border-gray-800 aspect-square max-w-sm mx-auto">
                    <div id="qr-reader" className="w-full h-full" />
                    {!scanning && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8">
                            <div className="w-20 h-20 rounded-2xl bg-violet-500/20 border-2 border-violet-500/50 flex items-center justify-center">
                                <Camera className="w-10 h-10 text-violet-400" />
                            </div>
                            <p className="text-gray-400 text-sm text-center">Camera is off. Press Start to begin scanning.</p>
                        </div>
                    )}
                    {/* Scanning animation overlay */}
                    {scanning && (
                        <div className="absolute inset-0 pointer-events-none">
                            <div className="absolute inset-8 border-2 border-violet-400 rounded-2xl" />
                            {/* Corner markers */}
                            <div className="absolute top-8 left-8 w-6 h-6 border-t-4 border-l-4 border-violet-400 rounded-tl-lg" />
                            <div className="absolute top-8 right-8 w-6 h-6 border-t-4 border-r-4 border-violet-400 rounded-tr-lg" />
                            <div className="absolute bottom-8 left-8 w-6 h-6 border-b-4 border-l-4 border-violet-400 rounded-bl-lg" />
                            <div className="absolute bottom-8 right-8 w-6 h-6 border-b-4 border-r-4 border-violet-400 rounded-br-lg" />
                            {/* Scan line */}
                            <div className="absolute left-10 right-10 h-0.5 bg-violet-400/70 rounded animate-bounce top-1/2" />
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex gap-3">
                    {!scanning ? (
                        <button onClick={startScanner}
                            className="flex-1 py-4 rounded-2xl bg-violet-600 hover:bg-violet-500 font-bold text-lg transition-colors flex items-center justify-center gap-2">
                            <Camera className="w-5 h-5" /> Start Scanning
                        </button>
                    ) : (
                        <button onClick={stopScanner}
                            className="flex-1 py-4 rounded-2xl bg-gray-700 hover:bg-gray-600 font-bold text-lg transition-colors">
                            Stop Camera
                        </button>
                    )}
                </div>

                {error && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                {/* Scan Result */}
                {result && (
                    <div onClick={clearResult}
                        className={`p-6 rounded-3xl border-2 cursor-pointer transition-all animate-fade-in ${result.success
                            ? 'bg-green-500/10 border-green-500/50'
                            : result.alreadyUsed
                                ? 'bg-yellow-500/10 border-yellow-500/50'
                                : 'bg-red-500/10 border-red-500/50'
                            }`}>
                        <div className="flex items-start gap-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${result.success ? 'bg-green-500' : result.alreadyUsed ? 'bg-yellow-500' : 'bg-red-500'
                                }`}>
                                {result.success
                                    ? <CheckCircle2 className="w-8 h-8 text-white" />
                                    : <XCircle className="w-8 h-8 text-white" />
                                }
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className={`text-lg font-black ${result.success ? 'text-green-400' : result.alreadyUsed ? 'text-yellow-400' : 'text-red-400'
                                    }`}>
                                    {result.success ? '✅ Entry Granted' : result.alreadyUsed ? '⚠️ Already Scanned' : '❌ Denied'}
                                </p>
                                {result.attendee && (
                                    <>
                                        <p className="text-white font-semibold mt-1">{result.attendee.name}</p>
                                        <p className="text-gray-400 text-sm">{result.attendee.email}</p>
                                    </>
                                )}
                                {result.alreadyUsed && result.scannedAt && (
                                    <p className="text-yellow-500/70 text-xs mt-1">
                                        Already scanned at {new Date(result.scannedAt).toLocaleTimeString()}
                                    </p>
                                )}
                                {!result.success && !result.alreadyUsed && (
                                    <p className="text-red-400/70 text-sm mt-1">{result.message}</p>
                                )}
                                <p className="text-gray-500 text-xs mt-3">Tap to dismiss</p>
                            </div>
                        </div>
                    </div>
                )}

                <p className="text-center text-gray-600 text-xs">
                    Point the camera at the attendee&apos;s QR code ticket
                </p>
            </div>
        </div>
    );
}
