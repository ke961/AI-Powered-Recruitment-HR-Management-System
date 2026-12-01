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
    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between card-hover">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            {interview.type} ROUND
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              interview.status === 'COMPLETED'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : interview.status === 'CANCELLED'
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {interview.status}
          </span>
        </div>

        <h3 className="text-base font-bold text-slate-900">
          {interview.application?.candidate?.user?.firstName} {interview.application?.candidate?.user?.lastName}
        </h3>
        <div className="text-xs text-slate-500 mt-0.5">
          Position: <strong>{interview.application?.job?.title}</strong>
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{new Date(interview.scheduledAt).toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400" />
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
                className="inline-flex items-center gap-1.5 text-brand-600 font-bold hover:underline"
              >
                <span>Join Virtual Meeting</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {interview.scorecards && interview.scorecards.length > 0 && (
          <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div className="font-bold text-emerald-700 mb-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Scorecard Submitted
            </div>
            <div className="text-[11px] text-slate-600">
              Recommendation: <strong>{interview.scorecards[0].overallRecommendation}</strong>
            </div>
            {interview.scorecards[0].feedbackNotes && (
              <div className="text-[11px] text-slate-500 italic mt-1 line-clamp-2">
                &ldquo;{interview.scorecards[0].feedbackNotes}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        {interview.status === 'SCHEDULED' ? (
          <>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onReschedule(interview)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition btn-press"
              >
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => onCancel(interview)}
                className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition btn-press"
              >
                Cancel
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenScorecard(interview)}
              className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs transition btn-press"
            >
              <Award className="w-3.5 h-3.5" />
              Scorecard
            </button>
          </>
        ) : (
          <div className="text-[11px] text-slate-400 italic">Session {interview.status.toLowerCase()}</div>
        )}
      </div>
    </div>
  );
}
