import Link from 'next/link';
import { Calendar, Users, Zap, Shield, ArrowRight, MapPin, Clock } from 'lucide-react';

export default function HomePage() {
    return (
        <div className="flex flex-col" suppressHydrationWarning>
            {/* Hero */}
            <section className="relative gradient-hero py-24 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                <div className="absolute top-20 left-10 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
                <div className="relative max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm text-white/80 mb-8 backdrop-blur-sm">
                        <Zap className="w-4 h-4 text-yellow-400" />
                        The smart way to manage college events
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
                        Discover & Create<br />
                        <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                            Incredible Events
                        </span>
                    </h1>
                    <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
                        The all-in-one platform for college events — create, share, register, and manage with ease. Workshops, hackathons, seminars and more.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/events" className="px-8 py-4 rounded-xl bg-white text-violet-700 font-bold text-lg hover:bg-violet-50 transition-all shadow-2xl hover:shadow-violet-500/25 hover:-translate-y-0.5">
                            Browse Events
                        </Link>
                        <Link href="/signup" className="px-8 py-4 rounded-xl glass text-white font-bold text-lg hover:bg-white/20 transition-all flex items-center gap-2">
                            Start Organizing <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-8 mt-20 max-w-2xl mx-auto">
                        {[['500+', 'Events Created'], ['10K+', 'Registrations'], ['100+', 'Colleges']].map(([num, label]) => (
                            <div key={label} className="text-center">
                                <p className="text-3xl font-black text-white">{num}</p>
                                <p className="text-sm text-white/50 mt-1">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-24 px-4 bg-background">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-black mb-4">Everything you need to run<br /><span className="text-gradient">amazing events</span></h2>
                        <p className="text-muted-foreground max-w-xl mx-auto">From creation to check-in, EventHub handles every aspect of your college event lifecycle.</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { icon: Calendar, title: 'Easy Event Creation', desc: 'Create professional event pages in minutes with our intuitive multi-step form.', color: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' },
                            { icon: Users, title: 'Smart Registration', desc: 'Automatic waitlists, college-based visibility, and QR ticket generation.', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
                            { icon: Zap, title: 'Razorpay Payments', desc: 'Collect ticket payments securely with full refund support and payment receipts.', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
                            { icon: Shield, title: 'QR Check-In', desc: 'Scan attendee QR codes at the door to mark attendance in real-time.', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
                            { icon: MapPin, title: 'Multi-College Support', desc: 'Public, college-only, or invited-college visibility for any event type.', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
                            { icon: Clock, title: 'Rich Analytics', desc: 'Track registrations, revenue, and attendance from your organizer dashboard.', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
                        ].map(({ icon: Icon, title, desc, color }) => (
                            <div key={title} className="p-6 rounded-2xl border bg-card card-hover">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                                <h3 className="font-bold text-lg mb-2">{title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 px-4 gradient-primary">
                <div className="max-w-3xl mx-auto text-center text-white">
                    <h2 className="text-4xl font-black mb-4">Ready to organize your next event?</h2>
                    <p className="text-white/80 mb-8 text-lg">Join hundreds of college organizers already using EventHub.</p>
                    <Link href="/signup" className="inline-block px-8 py-4 rounded-xl bg-white text-violet-700 font-bold text-lg hover:bg-violet-50 transition-all shadow-xl">
                        Create Free Account
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-4 border-t">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">© 2026 EventHub. Built for college communities.</p>
                    <div className="flex gap-6 text-sm text-muted-foreground">
                        <Link href="/events" className="hover:text-foreground transition-colors">Events</Link>
                        <Link href="/login" className="hover:text-foreground transition-colors">Login</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
