import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/context/toast-context';
import { AuthProvider } from '@/context/auth-context';
import { Navbar } from '@/components/navbar';
import { PageTransition } from '@/components/page-transition';

export const metadata: Metadata = {
  title: 'HireFlow AI — AI-Powered Recruitment & HR Management System',
  description:
    'Enterprise Applicant Tracking System with Explainable AI Resume Screening, Kanban Pipeline, and HR Operations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased selection:bg-brand-100 selection:text-brand-900">
        <ToastProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1 flex flex-col">
              <PageTransition>{children}</PageTransition>
            </main>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
