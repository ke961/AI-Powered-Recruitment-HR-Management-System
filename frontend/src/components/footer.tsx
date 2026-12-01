'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Sparkles } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();

  // Keep full-height internal dashboard and Kanban workspace free of extra bottom footer clutter
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/pipeline')) {
    return null;
  }

  return (
    <footer className="bg-[#07090e] border-t border-slate-800/80 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-slate-800/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                HireFlow<span className="text-brand-400">.ai</span>
              </span>
              <p className="text-[11px] text-slate-400">
                Enterprise Recruitment (ATS) &amp; People Operations Platform
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
            <Link href="/jobs" className="hover:text-brand-300 transition">
              Open Positions
            </Link>
            <Link href="/pipeline" className="hover:text-brand-300 transition">
              ATS Pipeline
            </Link>
            <Link href="/dashboard" className="hover:text-brand-300 transition">
              HR Intelligence
            </Link>
            <Link href="/login" className="hover:text-brand-300 transition">
              Portal Sign-In
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-2 text-slate-300 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Human-in-the-Loop Ethical AI Screening • Audit Logged • RBAC Enforced</span>
          </div>
          <div suppressHydrationWarning>
            &copy; {new Date().getFullYear()} HireFlow Enterprise Systems. MIT Licensed.
          </div>
        </div>
      </div>
    </footer>
  );
}
