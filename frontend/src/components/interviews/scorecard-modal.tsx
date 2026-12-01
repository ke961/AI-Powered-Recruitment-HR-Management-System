'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface ScorecardModalProps {
  interview: any | null;
  onClose: () => void;
  onSubmitted: () => void;
}

export function ScorecardModal({ interview, onClose, onSubmitted }: ScorecardModalProps) {
  const toast = useToast();
  const [technicalRating, setTechnicalRating] = useState(4);
  const [behavioralRating, setBehavioralRating] = useState(4);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [problemSolvingRating, setProblemSolvingRating] = useState(4);
  const [recommendation, setRecommendation] = useState('STRONG_HIRE');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview) return;
    setIsSubmitting(true);
    try {
      await api.submitScorecard(interview.id, {
        technicalRating: Number(technicalRating),
        behavioralRating: Number(behavioralRating),
        communicationRating: Number(communicationRating),
        problemSolvingRating: Number(problemSolvingRating),
        overallRecommendation: recommendation,
        feedbackNotes,
      });
      setFeedbackNotes('');
      toast.success('Scorecard submitted', `Recorded recommendation: ${recommendation}`);
      onClose();
      onSubmitted();
    } catch (e: any) {
      toast.error('Scorecard submission failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={!!interview}
      onClose={onClose}
      title="Structured Interview Scorecard"
      subtitle={
        interview
          ? `Evaluating ${interview.application?.candidate?.user?.firstName} ${interview.application?.candidate?.user?.lastName}`
          : ''
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Technical Competency (1–5)</label>
            <select
              value={technicalRating}
              onChange={(e) => setTechnicalRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-semibold text-slate-100"
            >
              <option value={5}>5 — Outstanding / Expert</option>
              <option value={4}>4 — Strong Competency</option>
              <option value={3}>3 — Meets Standard</option>
              <option value={2}>2 — Below Expectation</option>
              <option value={1}>1 — Significant Deficit</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Behavioral &amp; Culture (1–5)</label>
            <select
              value={behavioralRating}
              onChange={(e) => setBehavioralRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-semibold text-slate-100"
            >
              <option value={5}>5 — Exceptional Alignment</option>
              <option value={4}>4 — Strong Cultural Fit</option>
              <option value={3}>3 — Acceptable</option>
              <option value={2}>2 — Marginal</option>
              <option value={1}>1 — Misaligned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Communication Skills (1–5)</label>
            <select
              value={communicationRating}
              onChange={(e) => setCommunicationRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-semibold text-slate-100"
            >
              <option value={5}>5 — Articulate &amp; Persuasive</option>
              <option value={4}>4 — Clear &amp; Effective</option>
              <option value={3}>3 — Adequate</option>
              <option value={2}>2 — Unclear</option>
              <option value={1}>1 — Deficient</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Problem Solving (1–5)</label>
            <select
              value={problemSolvingRating}
              onChange={(e) => setProblemSolvingRating(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-semibold text-slate-100"
            >
              <option value={5}>5 — Highly Analytical</option>
              <option value={4}>4 — Sound Logic</option>
              <option value={3}>3 — Moderate</option>
              <option value={2}>2 — Struggled</option>
              <option value={1}>1 — Ineffective</option>
            </select>
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Overall Hiring Recommendation</label>
          <select
            value={recommendation}
            onChange={(e) => setRecommendation(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-bold text-brand-300"
          >
            <option value="STRONG_HIRE">Strong Hire — Prioritize Offer</option>
            <option value="HIRE">Hire — Candidate Meets Standards</option>
            <option value="NO_HIRE">No Hire — Skill or Alignment Gap</option>
            <option value="STRONG_NO_HIRE">Strong No Hire</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Interviewer Feedback Notes &amp; Evidence</label>
          <textarea
            rows={3}
            value={feedbackNotes}
            onChange={(e) => setFeedbackNotes(e.target.value)}
            placeholder="Provide specific behavioral observations and technical verification evidence..."
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 btn-press"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl btn-shimmer font-semibold inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Submit Official Scorecard
          </button>
        </div>
      </form>
    </Modal>
  );
}
