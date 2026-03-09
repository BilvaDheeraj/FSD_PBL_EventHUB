'use client';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useState } from 'react';
import { Menu, X, Calendar, Plus, LayoutDashboard, LogOut, User, Shield } from 'lucide-react';
import Image from 'next/image';

export default function Navbar() {
    const { user, logout, loading } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl" suppressHydrationWarning>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <Calendar className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-xl text-gradient">EventHub</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link href="/events" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Browse Events</Link>
                        {user && (
                            <>
                                {(user.role === 'organizer' || user.role === 'admin') && (
                                    <Link href="/create" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                        <Plus className="w-4 h-4" />Create Event
                                    </Link>
                                )}
                                {(user.role === 'organizer' || user.role === 'admin') && (
                                    <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
                                )}
                                <Link href="/my-registrations" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">My Events</Link>
                            </>
                        )}
                    </div>

                    {/* Auth */}
                    <div className="hidden md:flex items-center gap-3">
                        {loading ? (
                            <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                        ) : user ? (
                            <div className="relative">
                                <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                                    <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold">
                                        {user.avatar ? <Image src={user.avatar} alt={user.name} width={32} height={32} className="rounded-full" /> : user.name[0].toUpperCase()}
                                    </div>
                                    <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                                </button>
                                {dropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-popover shadow-xl p-1 animate-fade-in">
                                        <div className="px-3 py-2 border-b mb-1">
                                            <p className="text-sm font-semibold">{user.name}</p>
                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">{user.role}</span>
                                        </div>
                                        <Link href="/my-registrations" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                                            <User className="w-4 h-4" />My Registrations
                                        </Link>
                                        {(user.role === 'organizer' || user.role === 'admin') && (
                                            <Link href="/dashboard" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                                                <LayoutDashboard className="w-4 h-4" />Dashboard
                                            </Link>
                                        )}
                                        {user.role === 'admin' && (
                                            <Link href="/admin" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">
                                                <Shield className="w-4 h-4" />Admin Panel
                                            </Link>
                                        )}
                                        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors text-left mt-1">
                                            <LogOut className="w-4 h-4" />Sign Out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">Sign In</Link>
                                <Link href="/signup" className="px-4 py-2 text-sm font-semibold rounded-lg gradient-primary text-white hover:opacity-90 transition-opacity shadow-md">
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile toggle */}
                    <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden border-t bg-background px-4 py-4 space-y-2 animate-fade-in">
                    <Link href="/events" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">Browse Events</Link>
                    {user && (user.role === 'organizer' || user.role === 'admin') && (
                        <Link href="/create" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">Create Event</Link>
                    )}
                    {user && (user.role === 'organizer' || user.role === 'admin') && (
                        <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">Dashboard</Link>
                    )}
                    {user && (
                        <Link href="/my-registrations" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium">My Registrations</Link>
                    )}
                    {!user && (
                        <div className="flex gap-2 pt-2">
                            <Link href="/login" className="flex-1 py-2 text-center text-sm border rounded-lg">Sign In</Link>
                            <Link href="/signup" className="flex-1 py-2 text-center text-sm rounded-lg gradient-primary text-white">Get Started</Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}
