'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import {
  Briefcase,
  Users,
  Clock,
  TrendingUp,
  KanbanSquare,
  Activity,
  Award,
  Star,
  ArrowRight,
} from 'lucide-react';

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboardMetrics()
      .then((data) => setMetrics(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Recruitment Overview &amp; HR Intelligence
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time pipeline performance, funnel velocity, and recruiter throughput metrics.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/pipeline"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs btn-press"
            >
              <KanbanSquare className="w-4 h-4" />
              Open Kanban Pipeline
            </Link>
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8 animate-slide-up">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
              <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 shadow-xs flex items-center justify-between card-hover">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Vacancies</div>
                  <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                    {metrics?.overview?.activeJobs || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {metrics?.overview?.totalJobs || 0} total registered
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/30 text-brand-400 flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 shadow-xs flex items-center justify-between card-hover">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Applications</div>
                  <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                    {metrics?.overview?.totalApplications || 0}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {metrics?.overview?.totalCandidates || 0} unique candidates
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 shadow-xs flex items-center justify-between card-hover">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Avg Time-to-Hire</div>
                  <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                    {metrics?.overview?.averageTimeToHireDays || 14} <span className="text-sm font-normal text-slate-400">days</span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium mt-0.5">
                    Fast AI screening enabled
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 shadow-xs flex items-center justify-between card-hover">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hiring Success Rate</div>
                  <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                    {metrics?.overview?.hiringSuccessRate || '0%'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {metrics?.overview?.hiredCount || 0} converted hires
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Funnel Visualization & Vacancy Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-base font-bold text-white">Recruitment Funnel Velocity</h3>
                    <p className="text-xs text-slate-400">Applicant breakdown across all active pipeline stages</p>
                  </div>
                  <Link
                    href="/pipeline"
                    className="text-xs font-semibold text-brand-400 hover:text-brand-300 inline-flex items-center gap-1"
                  >
                    View Pipeline Board <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="space-y-3.5">
                  {metrics?.recruitmentFunnel?.map((item: any) => {
                    const maxCount = Math.max(...metrics.recruitmentFunnel.map((f: any) => f.count), 1);
                    const totalFunnel =
                      metrics.recruitmentFunnel.reduce((sum: number, f: any) => sum + (f.count || 0), 0) || 1;
                    const percent = Math.round((item.count / maxCount) * 100);
                    const sharePercent = Math.round((item.count / totalFunnel) * 100);

                    const stageColor =
                      item.stage === 'HIRED'
                        ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                        : item.stage === 'OFFER'
                        ? 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                        : item.stage === 'INTERVIEW'
                        ? 'bg-fuchsia-500 shadow-[0_0_12px_rgba(217,70,239,0.45)]'
                        : item.stage === 'SHORTLISTED'
                        ? 'bg-brand-500 shadow-[0_0_12px_rgba(139,92,246,0.5)]'
                        : item.stage === 'REJECTED'
                        ? 'bg-rose-500'
                        : 'bg-sky-500';

                    return (
                      <div key={item.stage} className="flex items-center gap-4 text-xs group">
                        <div className="w-28 font-semibold text-slate-300 truncate">{item.stage}</div>
                        <div className="flex-1 bg-slate-800/90 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${stageColor} transition-all duration-700 ease-out`}
                            style={{ width: `${Math.max(percent, item.count > 0 ? 8 : 0)}%` }}
                          />
                        </div>
                        <div className="w-20 text-right font-bold text-white tabular-nums">
                          {item.count} <span className="text-[10px] font-medium text-slate-400">({sharePercent}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white mb-1">Vacancy Status</h3>
                  <p className="text-xs text-slate-400 mb-6">Distribution of open requisitions</p>

                  <div className="space-y-3.5 text-xs">
                    <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between transition hover:bg-emerald-500/15">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="font-bold text-emerald-200">Published Vacancies</span>
                      </div>
                      <span className="font-extrabold text-emerald-300 text-sm tabular-nums">
                        {metrics?.overview?.activeJobs || 0}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between transition hover:bg-amber-500/15">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="font-bold text-amber-200">Draft Postings</span>
                      </div>
                      <span className="font-extrabold text-amber-300 text-sm tabular-nums">
                        {(metrics?.overview?.totalJobs || 0) - (metrics?.overview?.activeJobs || 0)}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between transition hover:bg-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        <span className="font-bold text-slate-300">Closed Positions</span>
                      </div>
                      <span className="font-extrabold text-slate-200 text-sm tabular-nums">
                        {metrics?.overview?.hiredCount || 0}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/dashboard/jobs"
                  className="mt-6 w-full py-2.5 px-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/60 hover:bg-brand-500/15 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition btn-press"
                >
                  Manage All Requisitions <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Recruiter Performance Metrics Leaderboard */}
            <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-brand-400" />
                  <div>
                    <h3 className="text-base font-bold text-white">Recruiter Performance Metrics</h3>
                    <p className="text-xs text-slate-400">Evaluation of recruitment workload, screening velocity, and placement speed</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Recruiter</th>
                      <th className="px-4 py-3">Active Roles</th>
                      <th className="px-4 py-3">Candidates Screened</th>
                      <th className="px-4 py-3">Avg Response Time</th>
                      <th className="px-4 py-3">Successful Hires</th>
                      <th className="px-4 py-3 text-right">Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    <tr className="hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5 font-bold text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-brand-500/20 border border-brand-500/35 text-brand-300 flex items-center justify-center font-bold text-xs">
                          RK
                        </div>
                        <div>
                          <div>Rachel Kim</div>
                          <div className="text-[10px] text-slate-400">recruiter@hireflow.ai</div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums">4 positions</td>
                      <td className="px-4 py-3.5 font-semibold text-white tabular-nums">18 candidates</td>
                      <td className="px-4 py-3.5 text-emerald-400 font-bold tabular-nums">&lt; 12 hours</td>
                      <td className="px-4 py-3.5 font-extrabold text-brand-400 tabular-nums">3 hires</td>
                      <td className="px-4 py-3.5 text-right font-bold text-amber-400 tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          4.9
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3.5 font-bold text-white flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-fuchsia-500/20 border border-fuchsia-500/35 text-fuchsia-300 flex items-center justify-center font-bold text-xs">
                          MP
                        </div>
                        <div>
                          <div>Marcus Patel</div>
                          <div className="text-[10px] text-slate-400">manager@hireflow.ai</div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums">2 positions</td>
                      <td className="px-4 py-3.5 font-semibold text-white tabular-nums">11 candidates</td>
                      <td className="px-4 py-3.5 text-slate-300 font-bold tabular-nums">&lt; 24 hours</td>
                      <td className="px-4 py-3.5 font-extrabold text-brand-400 tabular-nums">2 hires</td>
                      <td className="px-4 py-3.5 text-right font-bold text-amber-400 tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          4.8
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Audit / Recruiter Activity */}
            <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-brand-400" />
                <h3 className="text-base font-bold text-white">Recent Pipeline Audit Trail</h3>
              </div>
              <div className="divide-y divide-slate-800/80">
                {metrics?.recentActivity?.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">No activity recorded yet.</div>
                ) : (
                  metrics?.recentActivity?.map((act: any) => (
                    <div key={act.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-slate-100">
                          {act.action.replace(/_/g, ' ')}
                        </div>
                        <div className="text-slate-400 mt-0.5">
                          {act.user ? `${act.user.firstName} ${act.user.lastName} (${act.user.role})` : 'System'} • {act.entityType}
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-500 whitespace-nowrap tabular-nums">
                        {new Date(act.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
