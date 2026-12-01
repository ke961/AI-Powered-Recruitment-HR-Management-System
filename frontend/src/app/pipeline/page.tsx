'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { PIPELINE_STAGES } from '@/constants/pipeline';
import { toStringArray } from '@/lib/formatters';
import { useToast } from '@/context/toast-context';
import { AuthGuard } from '@/components/auth-guard';
import { PipelineSkeleton } from '@/components/ui/skeleton';
import { KanbanCard } from '@/components/pipeline/kanban-card';
import { CandidateDetailModal } from '@/components/pipeline/candidate-detail-modal';
import { RejectionModal } from '@/components/pipeline/rejection-modal';
import type { Application, JobPosting } from '@/types';
import { Sparkles, Search, X, Loader2 } from 'lucide-react';

function PipelineContent() {
  const toast = useToast();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('ALL');
  const [applications, setApplications] = useState<Application[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [draggingAppId, setDraggingAppId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [pendingRejectAppId, setPendingRejectAppId] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isScreeningRunning, setIsScreeningRunning] = useState(false);

  useEffect(() => {
    loadData(initialLoading);
  }, [selectedJobId]);

  const loadData = async (showSkeleton = false) => {
    if (showSkeleton) setInitialLoading(true);
    else setIsRefreshing(true);

    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.getAdminJobs(),
        selectedJobId === 'ALL'
          ? api.getAllApplications()
          : api.getApplicationsByJob(selectedJobId),
      ]);
      setJobs(jobsRes.data || []);
      setApplications(appsRes || []);
    } catch (e: any) {
      toast.error('Failed to load pipeline', e.message || 'Please check backend connectivity.');
    } finally {
      setInitialLoading(false);
      setIsRefreshing(false);
    }
  };

  const syncApplicationDetail = (updatedDetail: Application) => {
    setSelectedApp(updatedDetail);
    setApplications((prev) =>
      prev.map((a) => (a.id === updatedDetail.id ? { ...a, ...updatedDetail } : a)),
    );
  };

  const handleMoveStage = async (appId: string, targetStage: string, notes?: string, reason?: string) => {
    if (targetStage === 'REJECTED' && !reason) {
      setPendingRejectAppId(appId);
      return;
    }

    const previous = applications;
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appId ? { ...a, stage: targetStage as any, rejectionReason: reason ?? a.rejectionReason } : a,
      ),
    );
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({
        ...selectedApp,
        stage: targetStage as any,
        rejectionReason: reason ?? selectedApp.rejectionReason,
      });
    }

    try {
      const updated = await api.updateStage(appId, targetStage, notes, reason);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === appId ? { ...a, stage: updated.stage, rejectionReason: updated.rejectionReason } : a,
        ),
      );
      toast.success('Pipeline stage updated', `Candidate moved to ${targetStage}.`);
    } catch (e: any) {
      setApplications(previous);
      toast.error('Stage update failed', e.message || 'Could not update candidate stage.');
    }
  };

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData('text/plain') || draggingAppId;
    setDragOverStage(null);
    setDraggingAppId(null);

    if (appId) {
      const currentApp = applications.find((a) => a.id === appId);
      if (currentApp && currentApp.stage !== targetStage) {
        await handleMoveStage(appId, targetStage);
      }
    }
  };

  const handleAddNotes = async (notes: string) => {
    if (!selectedApp) return;
    setIsUpdating(true);
    try {
      await api.addRecruiterNotes(selectedApp.id, notes);
      const updatedDetail = await api.getApplicationDetail(selectedApp.id);
      syncApplicationDetail(updatedDetail);
      toast.success('Note saved', 'Recruiter evaluation notes updated.');
    } catch (e: any) {
      toast.error('Could not save note', e.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleOverrideAI = async (status: 'APPROVED' | 'OVERRIDDEN') => {
    if (!selectedApp) return;
    setIsUpdating(true);
    try {
      await api.overrideAiAnalysis(selectedApp.id, status, '');
      const updatedDetail = await api.getApplicationDetail(selectedApp.id);
      syncApplicationDetail(updatedDetail);
      toast.success(
        status === 'APPROVED' ? 'AI Assessment Approved' : 'AI Assessment Overridden',
        'Human review decision logged to audit trail.',
      );
    } catch (e: any) {
      toast.error('Review update failed', e.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTriggerScreening = async () => {
    if (!selectedApp) return;
    setIsScreeningRunning(true);
    try {
      await api.triggerScreening(selectedApp.id);
      const updated = await api.getApplicationDetail(selectedApp.id);
      syncApplicationDetail(updated);
      toast.success('AI screening complete', 'Explainable compatibility insights are ready.');
    } catch (e: any) {
      toast.error('AI screening failed', e.message || 'Ensure AI service is running.');
    } finally {
      setIsScreeningRunning(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    if (!searchQuery.trim()) return true;
    const name = `${app.candidate?.user?.firstName || ''} ${app.candidate?.user?.lastName || ''}`.toLowerCase();
    const jobTitle = (app.job?.title || '').toLowerCase();
    const skills = toStringArray(app.candidate?.skills).join(' ').toLowerCase();
    const q = searchQuery.toLowerCase();
    return name.includes(q) || jobTitle.includes(q) || skills.includes(q);
  });

  const scoredApps = applications.filter((a) => a.aiAnalysis?.overallMatchScore);
  const avgAiMatch = scoredApps.length
    ? Math.round(scoredApps.reduce((acc, a) => acc + (a.aiAnalysis?.overallMatchScore || 0), 0) / scoredApps.length)
    : 0;

  return (
    <div className="flex-1 flex flex-col bg-[#07090e] min-h-[calc(100vh-4rem)]">
      {/* Toolbar */}
      <div className="bg-[#0b0f1b]/90 backdrop-blur-xl border-b border-slate-800/80 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Vacancy:</span>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 bg-slate-900 text-slate-100 transition"
            >
              <option value="ALL">All Vacancies ({applications.length} candidates)</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.department})
                </option>
              ))}
            </select>
            {isRefreshing && <Loader2 className="w-4 h-4 animate-spin text-brand-400" />}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate, role, or skill..."
              className="text-xs pl-8 pr-8 py-1.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 w-64 bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:bg-slate-950 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-semibold">
            {filteredApps.length} Shown
          </div>
          {avgAiMatch > 0 && (
            <div className="px-2.5 py-1 rounded-lg bg-brand-500/15 text-brand-300 border border-brand-500/35 font-semibold inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              Avg AI Match: {avgAiMatch}%
            </div>
          )}
          <div className="hidden xl:flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" />80%+ Strong</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" />60–79% Moderate</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400" />&lt;60% Gap</span>
          </div>
        </div>
      </div>

      {initialLoading ? (
        <PipelineSkeleton />
      ) : (
        <div className="flex-1 p-6 overflow-x-auto flex gap-4 items-start select-none animate-stagger">
          {PIPELINE_STAGES.map((stage) => {
            const stageApps = filteredApps.filter((a) => a.stage === stage.id);
            const isOver = dragOverStage === stage.id;

            return (
              <div
                key={stage.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverStage !== stage.id) setDragOverStage(stage.id);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={`w-72 flex-shrink-0 rounded-2xl border ${stage.color} p-3 flex flex-col max-h-[calc(100vh-10.5rem)] transition-all duration-200 ${
                  isOver ? 'ring-2 ring-brand-400 bg-brand-500/15 scale-[1.015] shadow-[0_0_32px_-8px_rgba(139,92,246,0.5)]' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                    <span className="text-xs font-bold text-slate-100">{stage.label}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${stage.headerBg}`}>
                    {stageApps.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                  {stageApps.length === 0 ? (
                    <div
                      className={`py-10 text-center text-[11px] rounded-xl border border-dashed transition ${
                        isOver ? 'border-brand-400 bg-brand-500/15 text-brand-300 font-semibold' : 'border-slate-800 text-slate-500'
                      }`}
                    >
                      {isOver ? 'Drop candidate here' : 'No candidates'}
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <KanbanCard
                        key={app.id}
                        application={app}
                        stageId={stage.id}
                        isDragging={draggingAppId === app.id}
                        onDragStart={(e, id) => {
                          e.dataTransfer.setData('text/plain', id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDraggingAppId(id);
                        }}
                        onDragEnd={() => {
                          setDraggingAppId(null);
                          setDragOverStage(null);
                        }}
                        onSelect={setSelectedApp}
                        onMoveStage={handleMoveStage}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CandidateDetailModal
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onMoveStage={handleMoveStage}
        onAddNotes={handleAddNotes}
        onOverrideAI={handleOverrideAI}
        onTriggerScreening={handleTriggerScreening}
        isUpdating={isUpdating}
        isScreeningRunning={isScreeningRunning}
      />

      <RejectionModal
        isOpen={!!pendingRejectAppId}
        onClose={() => setPendingRejectAppId(null)}
        onConfirm={async (reason, notes) => {
          if (!pendingRejectAppId) return;
          const targetId = pendingRejectAppId;
          setPendingRejectAppId(null);
          await handleMoveStage(targetId, 'REJECTED', notes, reason);
        }}
      />
    </div>
  );
}

export default function PipelinePage() {
  return (
    <AuthGuard allowedRoles={['ADMIN', 'RECRUITER', 'HIRING_MANAGER']}>
      <PipelineContent />
    </AuthGuard>
  );
}
