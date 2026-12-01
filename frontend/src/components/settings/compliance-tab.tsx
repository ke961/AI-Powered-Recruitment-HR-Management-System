'use client';

import React from 'react';
import { ShieldAlert } from 'lucide-react';

export function ComplianceTab({ auditLogs }: { auditLogs: any[] }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-br from-indigo-50/50 via-white to-slate-50 p-6 rounded-3xl border border-indigo-200 shadow-xs">
        <div className="flex items-center gap-2 mb-2 text-indigo-950 font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-indigo-700" />
          Statutory Data Retention & Compliance Rules (EEOC & GDPR)
        </div>
        <p className="text-xs text-slate-600 leading-relaxed mb-4">
          In compliance with international data privacy laws, all applicant and interview evaluation records are subject to strict retention policies.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Resume Retention</div>
            <div className="font-extrabold text-slate-900 mt-0.5">12 Months</div>
            <div className="text-[10px] text-slate-500">Auto-anonymized after 365 days</div>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Interview Scorecards</div>
            <div className="font-extrabold text-slate-900 mt-0.5">24 Months</div>
            <div className="text-[10px] text-slate-500">Statutory EEOC audit retention</div>
          </div>
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Employee Records</div>
            <div className="font-extrabold text-slate-900 mt-0.5">7 Years</div>
            <div className="text-[10px] text-slate-500">Tax & statutory labor requirement</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">System Activity & Access Audit Trail</h3>
            <p className="text-xs text-slate-500">
              Immutable ledger of sensitive HR operations, score overrides, and status mutations
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 text-slate-700">
            {auditLogs.length} Records Logged
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Action Event</th>
                <th className="px-6 py-3.5">Actor / User</th>
                <th className="px-6 py-3.5">Target Entity</th>
                <th className="px-6 py-3.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                    No security audit entries recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-3.5 font-bold text-slate-900">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-medium">
                      {log.user ? `${log.user.firstName} ${log.user.lastName} (${log.user.role})` : 'System Service'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {log.entityType} ({log.entityId?.slice(0, 8)}...)
                    </td>
                    <td className="px-6 py-3.5 text-right text-slate-400 font-mono text-[11px]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
