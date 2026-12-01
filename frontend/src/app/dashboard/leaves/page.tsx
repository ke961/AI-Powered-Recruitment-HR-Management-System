'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { TableSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { CalendarOff, Check, X } from 'lucide-react';

export default function LeavesPage() {
  const toast = useToast();
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaves(true);
  }, []);

  const loadLeaves = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const data = await api.getAllLeaves();
      setLeaves(data || []);
    } catch (e: any) {
      toast.error('Failed to load leave requests', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const prev = leaves;
    setLeaves((list) => list.map((l) => (l.id === id ? { ...l, status } : l)));
    try {
      await api.reviewLeave(id, status);
      toast.success(
        status === 'APPROVED' ? 'Leave approved' : 'Leave declined',
        `Request marked as ${status}.`,
      );
      loadLeaves(false);
    } catch (e: any) {
      setLeaves(prev);
      toast.error('Review failed', e.message);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Leave Requests &amp; Approvals</h1>
          <p className="text-xs text-slate-400 mt-1">Review employee leave applications and monitor quota balances.</p>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : leaves.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <CalendarOff className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No active leave requests</div>
            <p className="text-xs text-slate-400 mt-1">Leave applications submitted by team members will appear here for approval.</p>
          </div>
        ) : (
          <div className="bg-[#0d121f]/95 rounded-3xl border border-slate-800/90 overflow-hidden shadow-xs animate-slide-up">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/70 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Employee</th>
                    <th className="px-6 py-3.5">Leave Type</th>
                    <th className="px-6 py-3.5">Duration &amp; Dates</th>
                    <th className="px-6 py-3.5">Reason</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {leaves.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4 font-bold text-white">
                        {req.employee?.user?.firstName} {req.employee?.user?.lastName}
                      </td>
                      <td className="px-6 py-4 font-semibold text-brand-400">{req.leaveType}</td>
                      <td className="px-6 py-4 tabular-nums">
                        <div className="font-bold text-white">{req.daysCount} Day(s)</div>
                        <div className="text-[11px] text-slate-400">
                          {new Date(req.startDate).toLocaleDateString()} &mdash; {new Date(req.endDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs truncate text-slate-300">{req.reason}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors ${
                            req.status === 'APPROVED'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : req.status === 'REJECTED'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {req.status === 'PENDING' ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleReview(req.id, 'APPROVED')}
                              className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 shadow-xs transition btn-press"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReview(req.id, 'REJECTED')}
                              className="px-3 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 font-semibold text-xs flex items-center gap-1 transition btn-press"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
