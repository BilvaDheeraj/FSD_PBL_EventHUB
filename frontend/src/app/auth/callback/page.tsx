'use client';
import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import { useAuth } from '@/lib/auth';

export default function AuthCallbackPage() {
    const router = useRouter();
    const params = useSearchParams();
    const { refetchUser } = useAuth();

    useEffect(() => {
        const access = params.get('access');
        const refresh = params.get('refresh');
        if (access && refresh) {
            Cookies.set('access_token', access, { expires: 1 });
            Cookies.set('refresh_token', refresh, { expires: 7 });
            (async () => { await refetchUser(); router.replace('/events'); })();
        } else {
            router.replace('/login?error=auth_failed');
        }
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="w-10 h-10 rounded-full gradient-primary animate-spin mx-auto mb-4" style={{ borderTopColor: 'transparent' }} />
                <p className="text-muted-foreground">Signing you in...</p>
            </div>
        </div>
    );
}
