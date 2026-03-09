import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import Navbar from '@/components/layout/Navbar';
import { Toaster } from 'sonner';
import QueryProvider from '@/components/layout/QueryProvider';

export const metadata: Metadata = {
    title: { default: 'EventHub — College Event Platform', template: '%s | EventHub' },
    description: 'Discover, create and manage college events. Workshops, hackathons, seminars and more.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
            </head>
            <body className="min-h-screen bg-background" suppressHydrationWarning>
                <QueryProvider>
                    <AuthProvider>
                        <Navbar />
                        <main className="min-h-[calc(100vh-4rem)]">{children}</main>
                        <Toaster richColors position="top-right" />
                    </AuthProvider>
                </QueryProvider>
                {/* Razorpay checkout SDK — loaded before interactive to ensure it's ready */}
                <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive" />
            </body>
        </html>
    );
}
