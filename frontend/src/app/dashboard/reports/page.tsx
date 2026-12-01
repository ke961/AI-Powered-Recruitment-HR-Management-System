'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { TableSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { Download } from 'lucide-react';

export default function ReportsPage() {
  const toast = useToast();
  const [report, setReport] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReportsSummary()
      .then((data) => setReport(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const downloadCsv = (type: 'applications' | 'jobs') => {
    const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'}/reports/export/${type}`;
    window.open(url, '_blank');
    toast.success('Export started', `Downloading ${type} report as CSV.`);
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Recruitment & Compliance Reports</h1>
            <p className="text-xs text-slate-500 mt-1">
              Analyze stage conversion performance and export statutory recruitment records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => downloadCsv('applications')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition shadow-xs btn-press"
            >
              <Download className="w-3.5 h-3.5" />
              Export Applications (CSV)
            </button>
            <button
              type="button"
              onClick={() => downloadCsv('jobs')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold text-xs hover:bg-slate-50 transition shadow-xs btn-press"
            >
              <Download className="w-3.5 h-3.5" />
              Export Jobs (CSV)
            </button>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} cols={3} />
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Overview Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 card-hover">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Total Published Jobs</div>
                <div className="text-2xl font-extrabold text-slate-950 mt-1 tabular-nums">{report?.summary?.totalJobs || 0}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 card-hover">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Total Candidates Applied</div>
                <div className="text-2xl font-extrabold text-slate-950 mt-1 tabular-nums">{report?.summary?.totalApplications || 0}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 card-hover">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Formal Offers Generated</div>
                <div className="text-2xl font-extrabold text-slate-950 mt-1 tabular-nums">{report?.summary?.totalOffers || 0}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200/90 card-hover">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Offers Accepted</div>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1 tabular-nums">{report?.summary?.acceptedOffers || 0}</div>
              </div>
            </div>

            {/* Stage Conversion Rates */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-950">Pipeline Stage Conversion Performance</h3>
                <span className="text-xs text-slate-400 tabular-nums">Total applications tracked: {report?.summary?.totalApplications || 0}</span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Stage</th>
                    <th className="px-6 py-3.5">Applicant Volume</th>
                    <th className="px-6 py-3.5">Conversion Share (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report?.stageConversions?.map((row: any) => {
                    const numericRate = Math.min(
                      100,
                      Math.max(0, Number.parseFloat(String(row.conversionRate ?? '0').replace('%', '')) || 0),
                    );
                    const barColor =
                      row.stage === 'HIRED'
                        ? 'bg-emerald-500'
                        : row.stage === 'OFFER'
                        ? 'bg-indigo-500'
                        : row.stage === 'INTERVIEW'
                        ? 'bg-purple-500'
                        : row.stage === 'SHORTLISTED'
                        ? 'bg-brand-500'
                        : row.stage === 'REJECTED'
                        ? 'bg-rose-400'
                        : 'bg-slate-400';

                    return (
                      <tr key={row.stage} className="hover:bg-slate-50/60 transition">
                        <td className="px-6 py-3.5 font-bold text-slate-900">{row.stage}</td>
                        <td className="px-6 py-3.5 font-semibold tabular-nums">{row.count} candidates</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3 max-w-xs">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${barColor} transition-all duration-500`}
                                style={{ width: `${Math.max(numericRate, numericRate > 0 ? 4 : 0)}%` }}
                              />
                            </div>
                            <span className="w-14 text-right font-mono font-bold text-slate-900 tabular-nums">
                              {row.conversionRate}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
