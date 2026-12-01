'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  History,
  Loader2,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { toStringArray } from '@/lib/formatters';
import type { Application } from '@/types';

interface CandidateDetailModalProps {
  application: Application | null;
  onClose: () => void;
  onMoveStage: (appId: string, targetStage: string) => void;
  onAddNotes: (notes: string) => Promise<void>;
  onOverrideAI: (status: 'APPROVED' | 'OVERRIDDEN') => Promise<void>;
  onTriggerScreening: () => Promise<void>;
  isUpdating: boolean;
  isScreeningRunning: boolean;
}

export function CandidateDetailModal({
  application,
  onClose,
  onMoveStage,
  onAddNotes,
  onOverrideAI,
  onTriggerScreening,
  isUpdating,
  isScreeningRunning,
}: CandidateDetailModalProps) {
  const [notesInput, setNotesInput] = useState('');

  const matchedSkills = toStringArray(application?.aiAnalysis?.skillsMatched);
  const missingSkills = toStringArray(application?.aiAnalysis?.skillsMissing);

  const handleSaveNote = async () => {
    if (!notesInput.trim()) return;
    await onAddNotes(notesInput.trim());
    setNotesInput('');
  };

  return (
    <Modal
      isOpen={!!application}
      onClose={onClose}
      maxWidth="3xl"
      title={
        application
          ? `${application.candidate?.user?.firstName || ''} ${application.candidate?.user?.lastName || ''}`
          : ''
      }
      subtitle={
        application
          ? `${application.stage} • Applied for ${application.job?.title || ''} (${application.job?.department || ''}) • ${application.candidate?.user?.email || ''}`
          : ''
      }
      footer={
        application && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-400 font-medium">Advance to:</span>
              {['SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onMoveStage(application.id, st)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition btn-press ${
                    application.stage === st
                      ? 'bg-brand-600 text-white shadow-glow'
                      : st === 'REJECTED'
                      ? 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35'
                      : 'bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs hover:bg-slate-700 transition btn-press"
            >
              Close
            </button>
          </div>
        )
      }
    >
      {application && (
        <div className="space-y-6">
          {application.aiAnalysis ? (
            <div className="bg-gradient-to-br from-brand-500/15 via-[#111829] to-fuchsia-500/10 p-5 rounded-2xl border border-brand-500/35 shadow-glow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-400" />
                  <span className="text-sm font-bold text-white">Explainable AI Match Assessment</span>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold btn-shimmer shadow-xs tabular-nums">
                  {application.aiAnalysis.overallMatchScore}% Match
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {application.aiAnalysis.matchExplanation}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="font-bold text-emerald-400 mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Matched Skills ({matchedSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {matchedSkills.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[11px] font-medium border border-emerald-500/30">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-bold text-amber-400 mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missing / Unverified Skills ({missingSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {missingSkills.length === 0 ? (
                      <span className="text-slate-400 text-[11px]">All required skills verified</span>
                    ) : (
                      missingSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[11px] font-medium border border-amber-500/30">
                          {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-brand-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-4 h-4 text-brand-400" />
                  <span>Review Status: <strong className="text-white">{application.aiAnalysis.humanReviewStatus}</strong></span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onOverrideAI('APPROVED')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition btn-press disabled:opacity-50"
                  >
                    Approve Match
                  </button>
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onOverrideAI('OVERRIDDEN')}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs hover:bg-slate-700 transition btn-press disabled:opacity-50"
                  >
                    Override Recommendation
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 text-center text-xs text-slate-400 flex flex-wrap items-center justify-center gap-3">
              <span>Resume uploaded. AI screening has not been triggered yet.</span>
              <button
                type="button"
                disabled={isScreeningRunning}
                onClick={onTriggerScreening}
                className="px-3.5 py-1.5 rounded-xl btn-shimmer font-semibold text-xs inline-flex items-center gap-1.5 btn-press disabled:opacity-60"
              >
                {isScreeningRunning && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isScreeningRunning ? 'Analyzing Resume...' : 'Run AI Resume Screen'}
              </button>
            </div>
          )}

          {/* Cover Letter & Resume Link */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider">Candidate Resume &amp; Cover Letter</div>
            {application.coverLetter && (
              <div className="p-3.5 rounded-xl bg-slate-900/70 text-xs text-slate-300 italic border border-slate-800">
                &ldquo;{application.coverLetter}&rdquo;
              </div>
            )}
            <div className="flex items-center gap-3">
              {application.resumeUrl ? (
                <a
                  href={application.resumeUrl.startsWith('http') ? application.resumeUrl : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}${application.resumeUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500/15 text-brand-300 border border-brand-500/35 text-xs font-semibold hover:bg-brand-500/25 transition shadow-xs btn-press"
                >
                  <FileText className="w-4 h-4 text-brand-400" />
                  View Uploaded Resume (PDF/DOCX)
                  <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </a>
              ) : (
                <span className="text-xs text-slate-500">No CV attachment found.</span>
              )}
            </div>
          </div>

          {application.rejectionReason && (
            <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-xs text-rose-300">
              <div className="font-bold flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400" />
                Rejection Classification: {application.rejectionReason}
              </div>
            </div>
          )}

          {/* Recruiter Evaluation Notes */}
          <div>
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Recruiter Evaluation Notes</div>
            {application.recruiterNotes && (
              <div className="p-3.5 rounded-xl bg-slate-900/70 text-xs text-slate-300 whitespace-pre-line border border-slate-800 mb-2">
                {application.recruiterNotes}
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
                    handleSaveNote();
                  }
                }}
                placeholder="Add recruiter feedback, interview remarks, or evaluation notes..."
                className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              />
              <button
                type="button"
                onClick={handleSaveNote}
                disabled={isUpdating || !notesInput.trim()}
                className="px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs disabled:opacity-50 btn-press"
              >
                Save Note
              </button>
            </div>
          </div>

          {/* Application Timeline Audit Trail */}
          <div>
            <div className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-400" />
              Application Lifecycle History
            </div>
            <div className="space-y-2 border-l-2 border-slate-800 pl-4 ml-1 text-xs text-slate-400">
              <div>
                <span className="font-semibold text-slate-100">Application Submitted</span>
                <div className="text-[11px] text-slate-500 tabular-nums">{new Date(application.appliedAt).toLocaleString()}</div>
              </div>
              {application.aiAnalysis && (
                <div>
                  <span className="font-semibold text-slate-100">
                    AI Resume Screen Completed ({application.aiAnalysis.overallMatchScore}% match)
                  </span>
                  <div className="text-[11px] text-slate-500">
                    Extracted {matchedSkills.length} matching skills
                  </div>
                </div>
              )}
              <div>
                <span className="font-semibold text-slate-100">Current Pipeline Stage: {application.stage}</span>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  Last updated: {new Date(application.updatedAt || application.appliedAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
