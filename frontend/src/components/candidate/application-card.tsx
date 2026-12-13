'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, CheckCircle2, ExternalLink, Gift, Loader2 } from 'lucide-react';
import { PipelineStepper } from './pipeline-stepper';
import type { Application } from '@/types';

interface ApplicationCardProps {
  application: Application;
  onWithdraw: (appId: string) => void;
  onRespondToOffer: (offerId: string, decision: 'ACCEPTED' | 'DECLINED', notes: string) => Promise<void>;
}

export function ApplicationCard({
  application,
  onWithdraw,
  onRespondToOffer,
}: ApplicationCardProps) {
  const [respondingOffer, setRespondingOffer] = useState(false);
  const [offerNotes, setOfferNotes] = useState('');
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);

  const handleOfferDecision = async (decision: 'ACCEPTED' | 'DECLINED') => {
    if (!application.offer) return;
    setIsSubmittingOffer(true);
    try {
      await onRespondToOffer(application.offer.id, decision, offerNotes);
      setRespondingOffer(false);
      setOfferNotes('');
    } finally {
      setIsSubmittingOffer(false);
    }
  };

  return (
    <div className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs flex flex-col gap-6 card-hover">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-500/15 text-brand-300 border border-brand-500/35">
              {application.job?.department}
            </span>
            <span className="text-[11px] text-slate-400">
              {application.job?.employmentType.replace('_', ' ')}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white">{application.job?.title}</h2>
          <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
            Applied on {new Date(application.appliedAt).toLocaleDateString()}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              application.stage === 'HIRED'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : application.stage === 'OFFER'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                : application.stage === 'INTERVIEW'
                ? 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/35'
                : application.stage === 'SHORTLISTED'
                ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                : application.stage === 'REJECTED' || application.stage === 'WITHDRAWN'
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-brand-500/15 text-brand-300 border-brand-500/35'
            }`}
          >
            Stage: {application.stage}
          </span>

          {application.stage !== 'HIRED' &&
            application.stage !== 'WITHDRAWN' &&
            application.stage !== 'REJECTED' && (
              <button
                type="button"
                onClick={() => onWithdraw(application.id)}
                className="text-xs text-rose-400 hover:text-rose-300 hover:underline font-semibold btn-press"
              >
                Withdraw
              </button>
            )}
        </div>
      </div>

      <PipelineStepper currentStage={application.stage} />

      {application.stage === 'HIRED' && (
        <div className="bg-emerald-500/10 rounded-2xl p-4 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs">
            <div className="font-bold text-emerald-300">Hired — Employee Dashboard Active</div>
            <div className="text-slate-300 mt-0.5">
              Your employee record, onboarding checklist, attendance, and leave portal are ready.
            </div>
          </div>
          <Link
            href="/candidate/dashboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs whitespace-nowrap transition btn-press self-start sm:self-center"
          >
            Open My Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {application.interviews && application.interviews.length > 0 && (
        <div className="bg-fuchsia-500/10 rounded-2xl p-4 border border-fuchsia-500/30">
          <div className="flex items-center gap-2 text-xs font-bold text-fuchsia-300 mb-2">
            <Calendar className="w-4 h-4 text-fuchsia-400" />
            Scheduled Interview Session
          </div>
          {application.interviews.map((int: any) => (
            <div key={int.id} className="text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-white">
                  {int.type} Interview • Status: {int.status}
                </div>
                <div className="text-slate-400 mt-0.5 tabular-nums">{new Date(int.scheduledAt).toLocaleString()}</div>
              </div>
              {int.meetingLink && (
                <a
                  href={int.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-fuchsia-600 text-white text-xs font-semibold hover:bg-fuchsia-500 transition btn-press"
                >
                  <span>Join Meeting</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {application.offer && (
        <div className="bg-amber-500/10 rounded-2xl p-5 border border-amber-500/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
              <Gift className="w-5 h-5 text-amber-400" />
              Formal Job Offer Received
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-amber-300 border border-amber-500/40">
              Status: {application.offer.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4 tabular-nums">
            <div>
              <span className="text-slate-400">Base Salary</span>
              <div className="font-bold text-white text-sm mt-0.5">
                ${application.offer.baseSalary?.toLocaleString()} / year
              </div>
            </div>
            <div>
              <span className="text-slate-400">Joining Date</span>
              <div className="font-bold text-white text-sm mt-0.5">
                {new Date(application.offer.joiningDate).toLocaleDateString()}
              </div>
            </div>
            <div>
              <span className="text-slate-400">Offer Expiry</span>
              <div className="font-bold text-white text-sm mt-0.5">
                {new Date(application.offer.expiryDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          {application.offer.status === 'SENT' && (
            <div className="pt-3 border-t border-amber-500/25">
              {respondingOffer ? (
                <div className="space-y-3 animate-fade-in">
                  <textarea
                    rows={2}
                    value={offerNotes}
                    onChange={(e) => setOfferNotes(e.target.value)}
                    placeholder="Add optional acceptance or response comments..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 bg-slate-950/80 text-slate-100 placeholder:text-slate-500"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isSubmittingOffer}
                      onClick={() => handleOfferDecision('ACCEPTED')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
                    >
                      {isSubmittingOffer ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Accept Formal Offer
                    </button>
                    <button
                      type="button"
                      disabled={isSubmittingOffer}
                      onClick={() => handleOfferDecision('DECLINED')}
                      className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 transition btn-press disabled:opacity-50"
                    >
                      Decline Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRespondingOffer(false)}
                      className="px-3 py-2 text-xs text-slate-400 hover:text-white hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRespondingOffer(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition shadow-sm btn-press"
                >
                  Review &amp; Respond to Offer &rarr;
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
