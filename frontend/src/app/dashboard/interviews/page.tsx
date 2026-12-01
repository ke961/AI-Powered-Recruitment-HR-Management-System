'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { InterviewCard } from '@/components/interviews/interview-card';
import { ScheduleInterviewModal } from '@/components/interviews/schedule-interview-modal';
import { RescheduleModal } from '@/components/interviews/reschedule-modal';
import { CancelInterviewModal } from '@/components/interviews/cancel-interview-modal';
import { ScorecardModal } from '@/components/interviews/scorecard-modal';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { Calendar, Plus } from 'lucide-react';

export default function InterviewsPage() {
  const toast = useToast();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>('ALL');

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedForScorecard, setSelectedForScorecard] = useState<any | null>(null);
  const [reschedulingInterview, setReschedulingInterview] = useState<any | null>(null);
  const [cancellingInterview, setCancellingInterview] = useState<any | null>(null);

  useEffect(() => {
    loadData(true);
  }, []);

  const loadData = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const [intList, appList] = await Promise.all([api.getInterviews(), api.getAllApplications()]);
      setInterviews(intList || []);
      setApplications(appList || []);
    } catch (e: any) {
      toast.error('Failed to load interviews', e.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredInterviews = interviews.filter((i) => statusFilter === 'ALL' || i.status === statusFilter);

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Interview Coordination & Scorecards</h1>
            <p className="text-xs text-slate-500 mt-1">
              Multi-round calendar scheduling, Google Meet links, structured evaluation scorecards, and hiring recommendations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowScheduleModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition btn-press"
          >
            <Plus className="w-4 h-4" />
            Schedule Interview Round
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
          {(['ALL', 'SCHEDULED', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition btn-press ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st} ({st === 'ALL' ? interviews.length : interviews.filter((i) => i.status === st).length})
            </button>
          ))}
        </div>

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : filteredInterviews.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 animate-fade-in">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <div className="text-base font-bold text-slate-800">No interviews match this filter</div>
            <p className="text-xs text-slate-500 mt-1">
              Click &ldquo;Schedule Interview Round&rdquo; above to coordinate a candidate evaluation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {filteredInterviews.map((int) => (
              <InterviewCard
                key={int.id}
                interview={int}
                onReschedule={setReschedulingInterview}
                onCancel={setCancellingInterview}
                onOpenScorecard={setSelectedForScorecard}
              />
            ))}
          </div>
        )}

        <ScheduleInterviewModal
          isOpen={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          applications={applications}
          onScheduled={() => loadData(false)}
        />
        <RescheduleModal
          interview={reschedulingInterview}
          onClose={() => setReschedulingInterview(null)}
          onRescheduled={() => loadData(false)}
        />
        <CancelInterviewModal
          interview={cancellingInterview}
          onClose={() => setCancellingInterview(null)}
          onCancelled={() => loadData(false)}
        />
        <ScorecardModal
          interview={selectedForScorecard}
          onClose={() => setSelectedForScorecard(null)}
          onSubmitted={() => loadData(false)}
        />
      </main>
    </div>
  );
}
