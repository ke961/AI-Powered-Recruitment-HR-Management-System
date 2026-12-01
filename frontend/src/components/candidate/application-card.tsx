'use client';

import React, { useState } from 'react';
import { Calendar, CheckCircle2, ExternalLink, Gift, Loader2 } from 'lucide-react';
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
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col gap-6 card-hover">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-50 text-brand-700 border border-brand-200">
              {application.job?.department}
            </span>
            <span className="text-[11px] text-slate-500">
              {application.job?.employmentType.replace('_', ' ')}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-950">{application.job?.title}</h2>
          <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
            Applied on {new Date(application.appliedAt).toLocaleDateString()}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              application.stage === 'HIRED'
                ? 'bg-emerald-100 text-emerald-800'
                : application.stage === 'OFFER'
                ? 'bg-amber-100 text-amber-800'
                : application.stage === 'INTERVIEW'
                ? 'bg-purple-100 text-purple-800'
                : application.stage === 'SHORTLISTED'
                ? 'bg-blue-100 text-blue-800'
                : application.stage === 'REJECTED' || application.stage === 'WITHDRAWN'
                ? 'bg-slate-100 text-slate-600'
                : 'bg-brand-50 text-brand-700'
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
                className="text-xs text-rose-600 hover:underline font-semibold btn-press"
              >
                Withdraw
              </button>
            )}
        </div>
      </div>

      <PipelineStepper currentStage={application.stage} />

      {application.interviews && application.interviews.length > 0 && (
        <div className="bg-purple-50/60 rounded-2xl p-4 border border-purple-200">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-900 mb-2">
            <Calendar className="w-4 h-4 text-purple-700" />
            Scheduled Interview Session
          </div>
          {application.interviews.map((int: any) => (
            <div key={int.id} className="text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900">
                  {int.type} Interview • Status: {int.status}
                </div>
                <div className="text-slate-500 mt-0.5 tabular-nums">{new Date(int.scheduledAt).toLocaleString()}</div>
              </div>
              {int.meetingLink && (
                <a
                  href={int.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition btn-press"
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
        <div className="bg-amber-50/70 rounded-2xl p-5 border border-amber-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
              <Gift className="w-5 h-5 text-amber-700" />
              Formal Job Offer Received
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-amber-800 border border-amber-300">
              Status: {application.offer.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4 tabular-nums">
            <div>
              <span className="text-slate-500">Base Salary</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                ${application.offer.baseSalary?.toLocaleString()} / year
              </div>
            </div>
            <div>
              <span className="text-slate-500">Joining Date</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {new Date(application.offer.joiningDate).toLocaleDateString()}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Offer Expiry</span>
              <div className="font-bold text-slate-900 text-sm mt-0.5">
                {new Date(application.offer.expiryDate).toLocaleDateString()}
              </div>
            </div>
          </div>

          {application.offer.status === 'SENT' && (
            <div className="pt-3 border-t border-amber-200/80">
              {respondingOffer ? (
                <div className="space-y-3 animate-fade-in">
                  <textarea
                    rows={2}
                    value={offerNotes}
                    onChange={(e) => setOfferNotes(e.target.value)}
                    placeholder="Add optional acceptance or response comments..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 bg-white"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isSubmittingOffer}
                      onClick={() => handleOfferDecision('ACCEPTED')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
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
                      className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-700 transition btn-press disabled:opacity-50"
                    >
                      Decline Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRespondingOffer(false)}
                      className="px-3 py-2 text-xs text-slate-600 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRespondingOffer(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition shadow-sm btn-press"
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
