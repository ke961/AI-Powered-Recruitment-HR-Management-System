'use client';

import React, { useState, useEffect } from 'react';
import { api, Application, JobPosting } from '@/lib/api';
import { useToast } from '@/context/toast-context';
import { Modal } from '@/components/ui/modal';
import { PipelineSkeleton } from '@/components/ui/skeleton';
import {
  Sparkles,
  Search,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  FileText,
  ShieldCheck,
  AlertTriangle,
  History,
  ExternalLink,
  X,
  Loader2,
} from 'lucide-react';

const STAGES = [
  { id: 'APPLIED', label: 'Applied', color: 'border-slate-200 bg-slate-50', headerBg: 'bg-slate-100 text-slate-700' },
  { id: 'SCREENING', label: 'Screening', color: 'border-blue-200 bg-blue-50/20', headerBg: 'bg-blue-100 text-blue-700' },
  { id: 'SHORTLISTED', label: 'Shortlisted', color: 'border-indigo-200 bg-indigo-50/20', headerBg: 'bg-indigo-100 text-indigo-700' },
  { id: 'INTERVIEW', label: 'Interview', color: 'border-purple-200 bg-purple-50/20', headerBg: 'bg-purple-100 text-purple-700' },
  { id: 'OFFER', label: 'Offer', color: 'border-amber-200 bg-amber-50/20', headerBg: 'bg-amber-100 text-amber-700' },
  { id: 'HIRED', label: 'Hired 🎉', color: 'border-emerald-200 bg-emerald-50/20', headerBg: 'bg-emerald-100 text-emerald-800' },
  { id: 'REJECTED', label: 'Rejected', color: 'border-rose-200 bg-rose-50/20', headerBg: 'bg-rose-100 text-rose-800' },
];

const REJECTION_REASONS = [
  'Skills mismatch with role prerequisites',
  'Failed technical or coding assessment',
  'Compensation / salary expectations misaligned',
  'Candidate withdrew or accepted competing offer',
  'Insufficient domain or industry experience',
  'Communication or cultural misalignment',
  'Position filled or headcount frozen',
  'Other / Recruiter discretion',
];

export default function PipelinePage() {
  const toast = useToast();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('ALL');
  const [applications, setApplications] = useState<Application[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Drag and drop state
  const [draggingAppId, setDraggingAppId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  // Selected candidate detail modal state
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [notesInput, setNotesInput] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isScreeningRunning, setIsScreeningRunning] = useState(false);

  // Rejection modal state
  const [pendingRejectAppId, setPendingRejectAppId] = useState<string | null>(null);
  const [selectedRejectionReason, setSelectedRejectionReason] = useState(REJECTION_REASONS[0]);
  const [rejectionNotes, setRejectionNotes] = useState('');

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
      prev.map((a) => (a.id === appId ? { ...a, stage: targetStage as any, rejectionReason: reason ?? a.rejectionReason } : a)),
    );
    if (selectedApp && selectedApp.id === appId) {
      setSelectedApp({ ...selectedApp, stage: targetStage as any, rejectionReason: reason ?? selectedApp.rejectionReason });
    }

    try {
      const updated = await api.updateStage(appId, targetStage, notes, reason);
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, stage: updated.stage, rejectionReason: updated.rejectionReason } : a)),
      );
      toast.success('Pipeline stage updated', `Candidate moved to ${targetStage}.`);
    } catch (e: any) {
      setApplications(previous);
      toast.error('Stage update failed', e.message || 'Could not update candidate stage.');
    }
  };

  const confirmRejection = async () => {
    if (!pendingRejectAppId) return;
    const targetId = pendingRejectAppId;
    setPendingRejectAppId(null);
    await handleMoveStage(targetId, 'REJECTED', rejectionNotes, selectedRejectionReason);
    setRejectionNotes('');
  };

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    e.dataTransfer.setData('text/plain', appId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingAppId(appId);
  };

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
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

  const handleAddNotes = async () => {
    if (!selectedApp || !notesInput.trim()) return;
    setIsUpdating(true);
    try {
      await api.addRecruiterNotes(selectedApp.id, notesInput.trim());
      const updatedDetail = await api.getApplicationDetail(selectedApp.id);
      syncApplicationDetail(updatedDetail);
      setNotesInput('');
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
    const skills = (app.candidate?.skills || []).join(' ').toLowerCase();
    const q = searchQuery.toLowerCase();
    return name.includes(q) || jobTitle.includes(q) || skills.includes(q);
  });

  return (
    <div className="flex-1 flex flex-col bg-slate-100 min-h-[calc(100vh-4rem)]">
      {/* Top Filter Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-16 z-20 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vacancy:</span>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 bg-white text-slate-800 transition"
            >
              <option value="ALL">All Vacancies ({applications.length} candidates)</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} ({job.department})
                </option>
              ))}
            </select>
            {isRefreshing && <Loader2 className="w-4 h-4 animate-spin text-brand-500" />}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate, role, or skill..."
              className="text-xs pl-8 pr-8 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 w-64 bg-slate-50 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 font-medium bg-brand-50 text-brand-700 px-2.5 py-1 rounded-lg border border-brand-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Match: 80%+ High • 60-79% Medium • &lt;60% Low</span>
          </div>
          <span className="hidden lg:inline text-slate-400">Drag & drop candidate cards across columns</span>
        </div>
      </div>

      {/* Kanban Board */}
      {initialLoading ? (
        <PipelineSkeleton />
      ) : (
        <div className="flex-1 p-6 overflow-x-auto flex gap-4 items-start select-none">
          {STAGES.map((stage) => {
            const stageApps = filteredApps.filter((a) => a.stage === stage.id);
            const isOver = dragOverStage === stage.id;

            return (
              <div
                key={stage.id}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={`w-72 flex-shrink-0 rounded-2xl border ${stage.color} p-3 flex flex-col max-h-[calc(100vh-10.5rem)] transition-all duration-200 ${
                  isOver ? 'ring-2 ring-brand-500 bg-brand-50/50 scale-[1.01] shadow-md' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200/60">
                  <span className="text-xs font-bold text-slate-800">{stage.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${stage.headerBg}`}>
                    {stageApps.length}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                  {stageApps.length === 0 ? (
                    <div
                      className={`py-10 text-center text-[11px] rounded-xl border border-dashed transition ${
                        isOver
                          ? 'border-brand-400 bg-brand-50 text-brand-600 font-semibold'
                          : 'border-slate-200 text-slate-400'
                      }`}
                    >
                      {isOver ? 'Drop candidate here' : 'No candidates'}
                    </div>
                  ) : (
                    stageApps.map((app) => {
                      const aiScore = app.aiAnalysis?.overallMatchScore;
                      const scoreBg =
                        !aiScore
                          ? 'bg-slate-100 text-slate-600'
                          : aiScore >= 80
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : aiScore >= 60
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200';

                      const isDragging = draggingAppId === app.id;

                      return (
                        <div
                          key={app.id}
                          draggable={true}
                          onDragStart={(e) => handleDragStart(e, app.id)}
                          onDragEnd={() => {
                            setDraggingAppId(null);
                            setDragOverStage(null);
                          }}
                          onClick={() => setSelectedApp(app)}
                          className={`bg-white rounded-xl p-3.5 border border-slate-200/80 hover:border-brand-500 shadow-xs hover:shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing group ${
                            isDragging
                              ? 'opacity-40 scale-95 rotate-1 border-dashed border-brand-400'
                              : 'hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1 mb-1.5">
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition">
                              {app.candidate?.user?.firstName} {app.candidate?.user?.lastName}
                            </h4>
                            {aiScore ? (
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${scoreBg}`}>
                                {aiScore}% Match
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500">
                                New
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-slate-500 line-clamp-1">{app.job?.title}</div>

                          {app.candidate?.skills && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {app.candidate.skills.slice(0, 3).map((s) => (
                                <span key={s} className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600 font-medium">
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                            <span className="text-slate-400">
                              {new Date(app.appliedAt).toLocaleDateString()}
                            </span>

                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              {stage.id !== 'APPLIED' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const idx = STAGES.findIndex((s) => s.id === stage.id);
                                    if (idx > 0) handleMoveStage(app.id, STAGES[idx - 1].id);
                                  }}
                                  className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 btn-press"
                                  title="Previous Stage"
                                >
                                  <ArrowLeft className="w-3 h-3" />
                                </button>
                              )}

                              {stage.id !== 'HIRED' && stage.id !== 'REJECTED' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const idx = STAGES.findIndex((s) => s.id === stage.id);
                                    if (idx >= 0 && idx < STAGES.length - 1) handleMoveStage(app.id, STAGES[idx + 1].id);
                                  }}
                                  className="p-1 rounded hover:bg-brand-50 text-brand-600 hover:text-brand-700 font-bold btn-press"
                                  title="Next Stage"
                                >
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate AI Review & Full Inspection Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        maxWidth="3xl"
        title={
          selectedApp
            ? `${selectedApp.candidate?.user?.firstName || ''} ${selectedApp.candidate?.user?.lastName || ''}`
            : ''
        }
        subtitle={
          selectedApp
            ? `${selectedApp.stage} • Applied for ${selectedApp.job?.title || ''} (${selectedApp.job?.department || ''}) • ${selectedApp.candidate?.user?.email || ''}`
            : ''
        }
        footer={
          selectedApp && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium">Advance to:</span>
                {['SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleMoveStage(selectedApp.id, st)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition btn-press ${
                      selectedApp.stage === st
                        ? 'bg-slate-900 text-white shadow-xs'
                        : st === 'REJECTED'
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition btn-press"
              >
                Close
              </button>
            </div>
          )
        }
      >
        {selectedApp && (
          <div className="space-y-6">
            {selectedApp.aiAnalysis ? (
              <div className="bg-gradient-to-br from-brand-50/50 via-white to-slate-50 p-5 rounded-2xl border border-brand-200 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-600" />
                    <span className="text-sm font-bold text-slate-900">Explainable AI Match Assessment</span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-brand-600 text-white shadow-xs">
                    {selectedApp.aiAnalysis.overallMatchScore}% Match
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed mb-4">
                  {selectedApp.aiAnalysis.matchExplanation}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-bold text-emerald-700 mb-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({selectedApp.aiAnalysis.skillsMatched?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedApp.aiAnalysis.skillsMatched?.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-bold text-amber-700 mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Missing / Unverified Skills ({selectedApp.aiAnalysis.skillsMissing?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {selectedApp.aiAnalysis.skillsMissing?.length === 0 ? (
                        <span className="text-slate-400 text-[11px]">All required skills verified</span>
                      ) : (
                        selectedApp.aiAnalysis.skillsMissing?.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-medium border border-amber-200">
                            {s}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-brand-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <ShieldCheck className="w-4 h-4 text-brand-600" />
                    <span>Review Status: <strong>{selectedApp.aiAnalysis.humanReviewStatus}</strong></span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleOverrideAI('APPROVED')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition btn-press disabled:opacity-50"
                    >
                      Approve Match
                    </button>
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleOverrideAI('OVERRIDDEN')}
                      className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-800 font-semibold text-xs hover:bg-slate-300 transition btn-press disabled:opacity-50"
                    >
                      Override Recommendation
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600 flex flex-wrap items-center justify-center gap-3">
                <span>Resume uploaded. AI screening has not been triggered yet.</span>
                <button
                  type="button"
                  disabled={isScreeningRunning}
                  onClick={handleTriggerScreening}
                  className="px-3.5 py-1.5 rounded-xl bg-brand-600 text-white font-semibold text-xs hover:bg-brand-700 transition inline-flex items-center gap-1.5 btn-press disabled:opacity-60"
                >
                  {isScreeningRunning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isScreeningRunning ? 'Analyzing Resume...' : 'Run AI Resume Screen'}
                </button>
              </div>
            )}

            {/* Cover Letter & Resume Link */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">Candidate Resume & Cover Letter</div>
              {selectedApp.coverLetter && (
                <div className="p-3.5 rounded-xl bg-slate-50 text-xs text-slate-700 italic border border-slate-200">
                  &ldquo;{selectedApp.coverLetter}&rdquo;
                </div>
              )}
              <div className="flex items-center gap-3">
                {selectedApp.resumeUrl ? (
                  <a
                    href={selectedApp.resumeUrl.startsWith('http') ? selectedApp.resumeUrl : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}${selectedApp.resumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 text-xs font-semibold hover:bg-brand-100 transition shadow-xs btn-press"
                  >
                    <FileText className="w-4 h-4 text-brand-600" />
                    View Uploaded Resume (PDF/DOCX)
                    <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">No CV attachment found.</span>
                )}
              </div>
            </div>

            {selectedApp.rejectionReason && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                <div className="font-bold flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  Rejection Classification: {selectedApp.rejectionReason}
                </div>
              </div>
            )}

            {/* Recruiter Evaluation Notes */}
            <div>
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Recruiter Evaluation Notes</div>
              {selectedApp.recruiterNotes && (
                <div className="p-3.5 rounded-xl bg-slate-50 text-xs text-slate-700 whitespace-pre-line border border-slate-200 mb-2">
                  {selectedApp.recruiterNotes}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && notesInput.trim()) {
                      e.preventDefault();
                      handleAddNotes();
                    }
                  }}
                  placeholder="Add recruiter feedback, interview remarks, or evaluation notes..."
                  className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
                <button
                  type="button"
                  onClick={handleAddNotes}
                  disabled={isUpdating || !notesInput.trim()}
                  className="px-4 py-2 rounded-xl bg-brand-600 text-white font-semibold text-xs disabled:opacity-50 hover:bg-brand-700 transition btn-press"
                >
                  Save Note
                </button>
              </div>
            </div>

            {/* Application Timeline Audit Trail */}
            <div>
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-slate-500" />
                Application Lifecycle History
              </div>
              <div className="space-y-2 border-l-2 border-slate-200 pl-4 ml-1 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-900">Application Submitted</span>
                  <div className="text-[11px] text-slate-400">{new Date(selectedApp.appliedAt).toLocaleString()}</div>
                </div>
                {selectedApp.aiAnalysis && (
                  <div>
                    <span className="font-semibold text-slate-900">
                      AI Resume Screen Completed ({selectedApp.aiAnalysis.overallMatchScore}% match)
                    </span>
                    <div className="text-[11px] text-slate-400">
                      Extracted {selectedApp.aiAnalysis.skillsMatched?.length || 0} matching skills
                    </div>
                  </div>
                )}
                <div>
                  <span className="font-semibold text-slate-900">Current Pipeline Stage: {selectedApp.stage}</span>
                  <div className="text-[11px] text-slate-400">
                    Last updated: {new Date(selectedApp.updatedAt || selectedApp.appliedAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Rejection Reason Modal */}
      <Modal
        isOpen={!!pendingRejectAppId}
        onClose={() => setPendingRejectAppId(null)}
        maxWidth="md"
        title="Record Rejection Reason"
        icon={<XCircle className="w-5 h-5 text-rose-600" />}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingRejectAppId(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition btn-press"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmRejection}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 transition shadow-xs btn-press"
            >
              Confirm Rejection
            </button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-500">
            Please specify the statutory justification for declining this candidate application for audit records.
          </p>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Primary Reason</label>
            <select
              value={selectedRejectionReason}
              onChange={(e) => setSelectedRejectionReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
            >
              {REJECTION_REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Additional Recruiter Notes (Optional)</label>
            <textarea
              rows={3}
              value={rejectionNotes}
              onChange={(e) => setRejectionNotes(e.target.value)}
              placeholder="Specific feedback or evaluation findings..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
