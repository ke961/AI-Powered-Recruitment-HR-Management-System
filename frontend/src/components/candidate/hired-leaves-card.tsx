'use client';

import React, { useState } from 'react';
import { CalendarOff, Loader2, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface HiredLeavesCardProps {
  balance: any;
  requests: any[];
  onRefreshLeaves: () => Promise<void>;
}

export function HiredLeavesCard({
  balance,
  requests,
  onRefreshLeaves,
}: HiredLeavesCardProps) {
  const toast = useToast();
  const [showForm, setShowForm] = useState(false);
  const [leaveType, setLeaveType] = useState<'ANNUAL' | 'SICK' | 'CASUAL' | 'UNPAID'>('ANNUAL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const quotas = [
    { label: 'Annual', used: balance?.annualUsed || 0, allowed: balance?.annualAllowed || 15, color: 'bg-brand-500' },
    { label: 'Sick', used: balance?.sickUsed || 0, allowed: balance?.sickAllowed || 10, color: 'bg-sky-500' },
    { label: 'Casual', used: balance?.casualUsed || 0, allowed: balance?.casualAllowed || 5, color: 'bg-fuchsia-500' },
  ];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.applyLeave({
        leaveType,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        reason: reason.trim(),
      });
      toast.success('Leave request submitted', 'Your request has been sent for manager approval.');
      setReason('');
      setStartDate('');
      setEndDate('');
      setShowForm(false);
      await onRefreshLeaves();
    } catch (e: any) {
      toast.error('Leave request failed', e.message || 'Check your dates and remaining balance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarOff className="w-5 h-5 text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-white">Time Off &amp; Leave Balances</h3>
            <p className="text-xs text-slate-400">View your annual quotas and submit leave requests</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-shimmer font-semibold text-xs btn-press"
        >
          <Plus className="w-3.5 h-3.5" />
          {showForm ? 'Close Form' : 'Request Leave'}
        </button>
      </div>

      {/* Balance Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs tabular-nums">
        {quotas.map((q) => {
          const remaining = Math.max(0, q.allowed - q.used);
          const pct = Math.min(100, Math.round((remaining / Math.max(q.allowed, 1)) * 100));
          return (
            <div key={q.label} className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">{q.label}</span>
                <span className="text-slate-400">
                  <strong className="text-white">{remaining}</strong> / {q.allowed} left
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${q.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <form onSubmit={handleApply} className="p-4 rounded-2xl bg-slate-950/75 border border-brand-500/35 space-y-3 text-xs animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-slate-300 block mb-1">Leave Type</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-100 font-semibold"
              >
                <option value="ANNUAL">Annual</option>
                <option value="SICK">Sick</option>
                <option value="CASUAL">Casual</option>
                <option value="UNPAID">Unpaid</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-300 block mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-100"
              />
            </div>
            <div>
              <label className="font-bold text-slate-300 block mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-100"
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief reason for time off..."
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-100 placeholder:text-slate-500"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-shimmer font-semibold disabled:opacity-50 btn-press"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Submit Leave Request
            </button>
          </div>
        </form>
      )}

      {/* Leave history */}
      {requests.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
          No leave requests submitted yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80 bg-slate-950/40 text-xs">
          {requests.slice(0, 5).map((req) => (
            <div key={req.id} className="p-3.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-white">
                  {req.leaveType} • {req.daysCount} day(s)
                </div>
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {new Date(req.startDate).toLocaleDateString()} — {new Date(req.endDate).toLocaleDateString()} • {req.reason}
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  req.status === 'APPROVED'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                    : req.status === 'REJECTED'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                }`}
              >
                {req.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
