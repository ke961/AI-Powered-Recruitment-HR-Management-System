'use client';

import React from 'react';
import { Award, CheckCircle2, Clock, ExternalLink, User } from 'lucide-react';

interface InterviewCardProps {
  interview: any;
  onReschedule: (interview: any) => void;
  onCancel: (interview: any) => void;
  onOpenScorecard: (interview: any) => void;
}

export function InterviewCard({
  interview,
  onReschedule,
  onCancel,
  onOpenScorecard,
}: InterviewCardProps) {
  return (
    <div className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs flex flex-col justify-between card-hover">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/35">
            {interview.type} ROUND
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
              interview.status === 'COMPLETED'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : interview.status === 'CANCELLED'
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
            }`}
          >
            {interview.status}
          </span>
        </div>

        <h3 className="text-base font-bold text-white">
          {interview.application?.candidate?.user?.firstName} {interview.application?.candidate?.user?.lastName}
        </h3>
        <div className="text-xs text-slate-400 mt-0.5">
          Position: <strong className="text-slate-200">{interview.application?.job?.title}</strong>
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-300">
          <div className="flex items-center gap-2 tabular-nums">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>{new Date(interview.scheduledAt).toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-500" />
            <span>
              Interviewer: {interview.interviewer?.firstName} {interview.interviewer?.lastName}
            </span>
          </div>

          {interview.meetingLink && (
            <div className="pt-2">
              <a
                href={interview.meetingLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-brand-400 font-bold hover:text-brand-300 hover:underline"
              >
                <span>Join Virtual Meeting</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {interview.scorecards && interview.scorecards.length > 0 && (
          <div className="mt-4 p-3 rounded-2xl bg-slate-900/70 border border-slate-800 text-xs">
            <div className="font-bold text-emerald-400 mb-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Scorecard Submitted
            </div>
            <div className="text-[11px] text-slate-300">
              Recommendation: <strong className="text-white">{interview.scorecards[0].overallRecommendation}</strong>
            </div>
            {interview.scorecards[0].feedbackNotes && (
              <div className="text-[11px] text-slate-400 italic mt-1 line-clamp-2">
                &ldquo;{interview.scorecards[0].feedbackNotes}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
        {interview.status === 'SCHEDULED' ? (
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onReschedule(interview)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition btn-press"
              >
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => onCancel(interview)}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 font-semibold text-xs transition btn-press"
              >
                Cancel
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenScorecard(interview)}
              className="px-3.5 py-1.5 rounded-xl btn-shimmer font-semibold text-xs flex items-center gap-1 btn-press"
            >
              <Award className="w-3.5 h-3.5" />
              Scorecard
            </button>
          </>
        ) : (
          <div className="text-[11px] text-slate-500 italic">Session {interview.status.toLowerCase()}</div>
        )}
      </div>
    </div>
  );
}
