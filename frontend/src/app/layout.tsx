import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/context/toast-context';
import { AuthProvider } from '@/context/auth-context';
import { Navbar } from '@/components/navbar';
import { PageTransition } from '@/components/page-transition';
import { Footer } from '@/components/footer';

export const metadata: Metadata = {
  title: 'HireFlow AI — Enterprise Recruitment & HR Management Platform',
  description:
    'Enterprise Applicant Tracking System with Explainable AI Resume Screening, Kanban Pipeline, and HR Operations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans antialiased selection:bg-brand-500/30 selection:text-brand-200"
      >
        <ToastProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1 flex flex-col">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
