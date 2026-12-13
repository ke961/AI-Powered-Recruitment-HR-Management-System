'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Loader2, LogIn, LogOut } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface HiredAttendanceCardProps {
  todayAttendance: any | null;
  monthlySummary: any | null;
  onRefreshAttendance: () => Promise<void>;
}

export function HiredAttendanceCard({
  todayAttendance,
  monthlySummary,
  onRefreshAttendance,
}: HiredAttendanceCardProps) {
  const toast = useToast();
  const [now, setNow] = useState<Date | null>(null);
  const [submitting, setSubmitting] = useState<'IN' | 'OUT' | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = async () => {
    setSubmitting('IN');
    try {
      const rec = await api.checkInAttendance();
      toast.success('Checked in!', `Logged at ${new Date(rec.checkIn).toLocaleTimeString()} (${rec.status}).`);
      await onRefreshAttendance();
    } catch (e: any) {
      toast.error('Check-in failed', e.message || 'Unable to log check-in.');
    } finally {
      setSubmitting(null);
    }
  };

  const handleCheckOut = async () => {
    setSubmitting('OUT');
    try {
      const rec = await api.checkOutAttendance();
      toast.success('Checked out!', `Work day logged until ${new Date(rec.checkOut).toLocaleTimeString()}.`);
      await onRefreshAttendance();
    } catch (e: any) {
      toast.error('Check-out failed', e.message || 'Unable to log check-out.');
    } finally {
      setSubmitting(null);
    }
  };

  const records = monthlySummary?.records || [];

  return (
    <div className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-white">Daily Attendance</h3>
            <p className="text-xs text-slate-400">Standard work day starts 09:00 AM (09:30 AM grace period)</p>
          </div>
        </div>
        {now && (
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-white tabular-nums">
            {now.toLocaleTimeString()}
          </div>
        )}
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs">
          {todayAttendance?.checkIn ? (
            <div className="space-y-1">
              <div className="font-bold text-white">
                Today&apos;s Status:{' '}
                <span className="text-emerald-400">{todayAttendance.status}</span>
              </div>
              <div className="text-slate-400 tabular-nums">
                In: {new Date(todayAttendance.checkIn).toLocaleTimeString()}
                {todayAttendance.checkOut
                  ? ` • Out: ${new Date(todayAttendance.checkOut).toLocaleTimeString()}`
                  : ' • Shift in progress'}
              </div>
            </div>
          ) : (
            <div className="text-slate-400">You have not checked in for today yet.</div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCheckIn}
            disabled={!!todayAttendance?.checkIn || submitting !== null}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition disabled:opacity-40 btn-press"
          >
            {submitting === 'IN' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogIn className="w-3.5 h-3.5" />}
            {todayAttendance?.checkIn ? 'Checked In' : 'Check In'}
          </button>

          <button
            type="button"
            onClick={handleCheckOut}
            disabled={!todayAttendance?.checkIn || !!todayAttendance?.checkOut || submitting !== null}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs disabled:opacity-40 btn-press"
          >
            {submitting === 'OUT' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />}
            {todayAttendance?.checkOut ? 'Checked Out' : 'Check Out'}
          </button>
        </div>
      </div>

      {/* Monthly stats */}
      <div className="grid grid-cols-3 gap-3 text-center text-xs tabular-nums">
        <div className="p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
          <div className="text-[10px] font-bold uppercase text-slate-400">Logged Days</div>
          <div className="text-lg font-extrabold text-white mt-0.5">
            {monthlySummary?.totalWorkingDaysLogged || 0}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
          <div className="text-[10px] font-bold uppercase text-emerald-300">On Time</div>
          <div className="text-lg font-extrabold text-emerald-300 mt-0.5">
            {monthlySummary?.presentDays || 0}
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25">
          <div className="text-[10px] font-bold uppercase text-amber-300">Late</div>
          <div className="text-lg font-extrabold text-amber-300 mt-0.5">
            {monthlySummary?.lateDays || 0}
          </div>
        </div>
      </div>

      {records.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Recent Logs This Month
          </div>
          <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80 bg-slate-950/40 text-xs">
            {records.slice(-4).reverse().map((rec: any) => (
              <div key={rec.id} className="px-3.5 py-2.5 flex items-center justify-between tabular-nums">
                <span className="text-slate-200 font-medium">
                  {new Date(rec.date).toLocaleDateString()}
                </span>
                <span className="text-slate-400 font-mono text-[11px]">
                  {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '—'}
                  {rec.checkOut ? ` → ${new Date(rec.checkOut).toLocaleTimeString()}` : ''}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    rec.status === 'PRESENT'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                  }`}
                >
                  {rec.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
