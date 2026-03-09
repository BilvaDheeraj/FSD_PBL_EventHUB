'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import api from './api';

interface User { id: string; name: string; email: string; role: string; avatar?: string; collegeId?: number; }
interface AuthContextType {
    user: User | null;
    setUser: (user: User | null) => void;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    // Always start as true so server and client HTML agree — avoids hydration mismatch
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        const token = Cookies.get('access_token');
        if (!token) { setLoading(false); return; } // no token → resolve immediately
        try {
            const { data } = await api.get('/api/users/me');
            setUser(data);
        } catch { setUser(null); Cookies.remove('access_token'); Cookies.remove('refresh_token'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchUser(); }, []);

    const login = async (email: string, password: string) => {
        const { data } = await api.post('/api/auth/login', { email, password });
        Cookies.set('access_token', data.access, { expires: 1 });
        Cookies.set('refresh_token', data.refresh, { expires: 7 });
        setUser(data.user);
    };

    const logout = () => {
        const refresh = Cookies.get('refresh_token');
        api.post('/api/auth/logout', { refresh }).catch(() => { });
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        setUser(null);
        window.location.href = '/';
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, logout, refetchUser: fetchUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be within AuthProvider');
    return ctx;
};
