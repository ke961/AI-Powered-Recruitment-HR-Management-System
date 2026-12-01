'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { DEMO_CREDENTIALS, DemoRoleKey } from '@/constants/demo-credentials';
import {
  Sparkles,
  ArrowRight,
  Briefcase,
  KanbanSquare,
  Zap,
  Users,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  Clock,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Publish & Attract',
    description: 'Launch branded job requisitions with role criteria and collect structured CV uploads.',
  },
  {
    step: '02',
    title: 'Explainable AI Screen',
    description: 'Extract skills from PDF/DOCX resumes with cited matched vs. missing competencies.',
  },
  {
    step: '03',
    title: 'Structured Scorecards',
    description: 'Coordinate multi-round interviews with 1–5 rubrics and transparent team feedback.',
  },
  {
    step: '04',
    title: 'Offer to Onboarding',
    description: 'Convert accepted offers into active employee records and automated onboarding tasks.',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { demoLogin } = useAuth();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const handleDemoStart = async (role: DemoRoleKey) => {
    setLoadingRole(role);
    try {
      await demoLogin(role);
      router.push(role === 'CANDIDATE' ? '/candidate/applications' : '/dashboard');
    } catch {
      // handled by toast
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#07090e]">
      {/* Executive Split Hero Section */}
      <section className="relative overflow-hidden bg-[#07090e] bg-grid-slate pt-14 pb-16 border-b border-slate-800/80">
        {/* Ambient Expressive Violet Glow Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-brand-600/20 blur-3xl animate-float-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-0 w-[28rem] h-[28rem] rounded-full bg-fuchsia-600/15 blur-3xl animate-pulse"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 text-left space-y-6 animate-spring-in">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/35 text-brand-300 text-xs font-semibold shadow-glow animate-slide-down">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-ping" />
                <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                Enterprise ATS &amp; HR Management System
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Hire Smarter with{' '}
                <span className="bg-gradient-to-r from-brand-400 via-violet-300 to-fuchsia-400 bg-[length:200%_auto] animate-gradient-x bg-clip-text text-transparent">
                  Explainable AI
                </span>{' '}
                &amp; Unified HR Ops.
              </h1>

              <p className="text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
                Replace disconnected spreadsheets with transparent CV screening, drag-and-drop Kanban pipelines, structured interview scorecards, and 1-click employee onboarding.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-shimmer font-semibold text-sm btn-press"
                >
                  <Briefcase className="w-4 h-4" />
                  Explore Open Careers
                </Link>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-100 font-semibold text-sm hover:bg-slate-800 hover:border-brand-500/50 transition shadow-xs btn-press"
                >
                  <KanbanSquare className="w-4 h-4 text-brand-400" />
                  HR Command Center
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> No Automated Rejections
                </span>
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-brand-400" /> Real-Time Funnel Analytics
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-fuchsia-400" /> Auditable Override Trail
                </span>
              </div>
            </div>

            {/* Interactive Product Assessment Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#0d121f]/95 backdrop-blur-xl rounded-3xl p-5 shadow-[0_0_55px_-12px_rgba(139,92,246,0.4)] border border-brand-500/35 text-white space-y-4 animate-float-slow">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-brand-500/40">
                      AC
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Alex Chen</div>
                      <div className="text-[11px] text-slate-400">Senior Full-Stack Engineer • CV Screened</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 tabular-nums animate-pulse-glow">
                    92% Match
                  </span>
                </div>

                <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800/90 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-100 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                      Explainable Compatibility Summary
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">HUMAN APPROVED</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-brand-500 via-violet-400 to-emerald-400 animate-gradient-x bg-[length:200%_auto]" />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Candidate demonstrates 5+ years of verified production experience in TypeScript, NestJS, and PostgreSQL matching 6 of 7 role requirements.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div>
                      <div className="text-emerald-400 font-semibold mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Matched
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL'].map((skill) => (
                          <span key={skill} className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-amber-400 font-semibold mb-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Unverified
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/25">
                          Kubernetes
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>Pipeline Stage: Shortlisted &rarr; Interview</span>
                  <span className="text-brand-400 font-semibold">Audit Logged</span>
                </div>
              </div>
            </div>
          </div>

          {/* Instant Role Sandbox Strip */}
          <div className="mt-12 bg-[#0d121f]/90 backdrop-blur-md rounded-2xl p-5 border border-slate-800/90 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Interactive Workspace Sandbox — One-Click Role Switcher
              </div>
              <div className="text-[11px] text-slate-400">
                Pre-seeded test accounts across all permission tiers
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-stagger">
              {Object.entries(DEMO_CREDENTIALS).map(([role, creds]) => {
                const isBusy = loadingRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    disabled={!!loadingRole}
                    onClick={() => handleDemoStart(role as DemoRoleKey)}
                    className="flex items-center justify-between text-left p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-brand-500/60 hover:bg-brand-500/10 transition-all duration-200 group card-hover btn-press disabled:opacity-60"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-white group-hover:text-brand-300 flex items-center gap-1.5">
                        {isBusy && <Loader2 className="w-3 h-3 animate-spin text-brand-400" />}
                        {creds.label.split(' ')[0]}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {creds.label.split('(')[1]?.replace(')', '')}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Progression Strip */}
      <section className="py-14 bg-[#090d17] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-stagger">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="bg-[#0e1422] p-5 rounded-2xl border border-slate-800/90 shadow-xs card-hover">
                <div className="text-xs font-mono font-bold text-brand-400 mb-2">{item.step}</div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Capability Pillars */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Built for Modern Talent &amp; People Operations
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            End-to-end coverage from vacancy publishing and AI CV extraction to formal offers, employee records, and compliance reports.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-stagger">
          <div className="bg-[#0d121f] p-6 rounded-3xl border border-slate-800/90 shadow-xs flex flex-col card-hover">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/35 flex items-center justify-center text-brand-400 mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Explainable AI Resume Screening</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed flex-1">
              Parses PDF and DOCX resumes against job requisitions. Surfaces 0–100% compatibility scores, matched vs. missing skills, and supporting resume evidence.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Mandatory human-in-the-loop review
            </div>
          </div>

          <div className="bg-[#0d121f] p-6 rounded-3xl border border-slate-800/90 shadow-xs flex flex-col card-hover">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/35 flex items-center justify-center text-fuchsia-400 mb-4">
              <KanbanSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Interactive Kanban Pipeline</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed flex-1">
              Move applicants effortlessly across 8 hiring stages with optimistic state updates, structured rejection classifications, and full audit history.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Immutable activity &amp; evaluation logging
            </div>
          </div>

          <div className="bg-[#0d121f] p-6 rounded-3xl border border-slate-800/90 shadow-xs flex flex-col card-hover">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400 mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Integrated HRIS Operations</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed flex-1">
              Convert accepted offers directly into employee profiles. Coordinate onboarding checklists, leave balances, attendance clock-ins, and CSV exports.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Unified recruitment-to-employee lifecycle
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
