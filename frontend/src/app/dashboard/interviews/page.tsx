'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Modal } from '@/components/ui/modal';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import {
  Calendar,
  Plus,
  CheckCircle2,
  ExternalLink,
  Award,
  Clock,
  User,
  Loader2,
  XCircle,
} from 'lucide-react';

export default function InterviewsPage() {
  const toast = useToast();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>('ALL');

  // Modals state
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedInterviewForScorecard, setSelectedInterviewForScorecard] = useState<any | null>(null);
  const [reschedulingInterview, setReschedulingInterview] = useState<any | null>(null);
  const [cancellingInterview, setCancellingInterview] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Schedule form state
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [type, setType] = useState('TECHNICAL');
  const [scheduledAt, setScheduledAt] = useState('2026-12-05T15:00');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/hfa-interview-session');
  const [notes, setNotes] = useState('');

  // Reschedule form state
  const [newScheduledAt, setNewScheduledAt] = useState('');
  const [newMeetingLink, setNewMeetingLink] = useState('');

  // Scorecard state
  const [technicalRating, setTechnicalRating] = useState(4);
  const [behavioralRating, setBehavioralRating] = useState(4);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [problemSolvingRating, setProblemSolvingRating] = useState(4);
  const [recommendation, setRecommendation] = useState('STRONG_HIRE');
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData(true);
  }, []);

  const loadData = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const [intList, appList] = await Promise.all([
        api.getInterviews(),
        api.getAllApplications(),
      ]);
      setInterviews(intList || []);
      setApplications(appList || []);
      if (appList?.length > 0 && !selectedAppId) setSelectedAppId(appList[0].id);
    } catch (e: any) {
      toast.error('Failed to load interviews', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const profile = await api.getProfile();
      await api.scheduleInterview({
        applicationId: selectedAppId,
        interviewerId: profile.id,
        type,
        scheduledAt: new Date(scheduledAt).toISOString(),
        meetingLink,
        notes,
      });
      setShowScheduleModal(false);
      setNotes('');
      toast.success('Interview scheduled', 'Calendar invite and meeting link dispatched.');
      loadData(false);
    } catch (e: any) {
      toast.error('Scheduling failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingInterview) return;
    setIsSubmitting(true);
    try {
      await api.updateInterviewStatus(
        reschedulingInterview.id,
        'SCHEDULED',
        `Rescheduled to ${new Date(newScheduledAt).toLocaleString()} with link: ${newMeetingLink}`,
      );
      setReschedulingInterview(null);
      toast.success('Interview rescheduled', 'Participants have been updated.');
      loadData(false);
    } catch (e: any) {
      toast.error('Reschedule failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingInterview) return;
    setIsSubmitting(true);
    try {
      await api.updateInterviewStatus(
        cancellingInterview.id,
        'CANCELLED',
        cancelReason.trim() || 'Cancelled by recruiter',
      );
      setCancellingInterview(null);
      setCancelReason('');
      toast.info('Interview cancelled', 'Status marked as cancelled in audit log.');
      loadData(false);
    } catch (e: any) {
      toast.error('Cancellation failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitScorecard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInterviewForScorecard) return;
    setIsSubmitting(true);
    try {
      await api.submitScorecard(selectedInterviewForScorecard.id, {
        technicalRating: Number(technicalRating),
        behavioralRating: Number(behavioralRating),
        communicationRating: Number(communicationRating),
        problemSolvingRating: Number(problemSolvingRating),
        overallRecommendation: recommendation,
        feedbackNotes,
      });
      setSelectedInterviewForScorecard(null);
      setFeedbackNotes('');
      toast.success('Scorecard submitted!', `Recorded recommendation: ${recommendation}`);
      loadData(false);
    } catch (e: any) {
      toast.error('Scorecard submission failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredInterviews = interviews.filter((i) => {
    if (statusFilter === 'ALL') return true;
    return i.status === statusFilter;
  });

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

        {/* Filter Pills */}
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
              <div
                key={int.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between card-hover"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {int.type} ROUND
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        int.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : int.status === 'CANCELLED'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {int.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {int.application?.candidate?.user?.firstName} {int.application?.candidate?.user?.lastName}
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Position: <strong>{int.application?.job?.title}</strong>
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>{new Date(int.scheduledAt).toLocaleString()}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-slate-400" />
                      <span>Interviewer: {int.interviewer?.firstName} {int.interviewer?.lastName}</span>
                    </div>

                    {int.meetingLink && (
                      <div className="pt-2">
                        <a
                          href={int.meetingLink}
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

                  {int.scorecards && int.scorecards.length > 0 && (
                    <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                      <div className="font-bold text-emerald-700 mb-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Scorecard Submitted
                      </div>
                      <div className="text-[11px] text-slate-600">
                        Recommendation: <strong>{int.scorecards[0].overallRecommendation}</strong>
                      </div>
                      {int.scorecards[0].feedbackNotes && (
                        <div className="text-[11px] text-slate-500 italic mt-1 line-clamp-2">
                          &ldquo;{int.scorecards[0].feedbackNotes}&rdquo;
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  {int.status === 'SCHEDULED' ? (
                    <>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setReschedulingInterview(int);
                            setNewScheduledAt(new Date(int.scheduledAt).toISOString().slice(0, 16));
                            setNewMeetingLink(int.meetingLink || '');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition btn-press"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCancellingInterview(int);
                            setCancelReason('');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition btn-press"
                        >
                          Cancel
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedInterviewForScorecard(int)}
                        className="px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs flex items-center gap-1 shadow-xs transition btn-press"
                      >
                        <Award className="w-3.5 h-3.5" />
                        Scorecard
                      </button>
                    </>
                  ) : (
                    <div className="text-[11px] text-slate-400 italic">
                      Session {int.status.toLowerCase()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Schedule Modal */}
        <Modal
          isOpen={showScheduleModal}
          onClose={() => setShowScheduleModal(false)}
          title="Schedule Interview Round"
          maxWidth="lg"
        >
          <form onSubmit={handleSchedule} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Select Candidate Application</label>
              <select
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
                required
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.candidate?.user?.firstName} {app.candidate?.user?.lastName} — {app.job?.title} ({app.stage})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Interview Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
                >
                  <option value="SCREENING">Initial Screening</option>
                  <option value="TECHNICAL">Technical Assessment</option>
                  <option value="BEHAVIORAL">Culture / Behavioral</option>
                  <option value="FINAL">Executive / Final Round</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                  required
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Virtual Meeting Link (Google Meet / Zoom)</label>
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                required
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Interviewer Preparation Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Focus areas: System design, concurrency, culture alignment..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold transition btn-press"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs inline-flex items-center gap-1.5 transition btn-press disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm & Dispatch Invite
              </button>
            </div>
          </form>
        </Modal>

        {/* Reschedule Modal */}
        <Modal
          isOpen={!!reschedulingInterview}
          onClose={() => setReschedulingInterview(null)}
          title="Reschedule Interview"
          maxWidth="md"
        >
          <form onSubmit={handleReschedule} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">New Date & Time</label>
              <input
                type="datetime-local"
                value={newScheduledAt}
                onChange={(e) => setNewScheduledAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                required
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Updated Meeting Link</label>
              <input
                type="url"
                value={newMeetingLink}
                onChange={(e) => setNewMeetingLink(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReschedulingInterview(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold btn-press"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save & Reschedule
              </button>
            </div>
          </form>
        </Modal>

        {/* Cancel Reason Modal */}
        <Modal
          isOpen={!!cancellingInterview}
          onClose={() => setCancellingInterview(null)}
          title="Cancel Interview Session"
          icon={<XCircle className="w-5 h-5 text-rose-600" />}
          maxWidth="md"
        >
          <form onSubmit={handleCancelSubmit} className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Provide a brief reason for cancelling the interview with{' '}
              <strong>
                {cancellingInterview?.application?.candidate?.user?.firstName}{' '}
                {cancellingInterview?.application?.candidate?.user?.lastName}
              </strong>
              .
            </p>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Candidate requested another slot, interviewer conflict..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
              required
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancellingInterview(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold btn-press"
              >
                Keep Scheduled
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm Cancellation
              </button>
            </div>
          </form>
        </Modal>

        {/* Scorecard Modal */}
        <Modal
          isOpen={!!selectedInterviewForScorecard}
          onClose={() => setSelectedInterviewForScorecard(null)}
          title="Structured Interview Scorecard"
          subtitle={
            selectedInterviewForScorecard
              ? `Evaluating ${selectedInterviewForScorecard.application?.candidate?.user?.firstName} ${selectedInterviewForScorecard.application?.candidate?.user?.lastName}`
              : ''
          }
          maxWidth="lg"
        >
          <form onSubmit={handleSubmitScorecard} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Technical Competency (1-5)</label>
                <select
                  value={technicalRating}
                  onChange={(e) => setTechnicalRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value={5}>5 - Outstanding / Expert</option>
                  <option value={4}>4 - Strong Competency</option>
                  <option value={3}>3 - Meets Standard</option>
                  <option value={2}>2 - Below Expectation</option>
                  <option value={1}>1 - Significant Deficit</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Behavioral & Culture (1-5)</label>
                <select
                  value={behavioralRating}
                  onChange={(e) => setBehavioralRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value={5}>5 - Exceptional Alignment</option>
                  <option value={4}>4 - Strong Cultural Fit</option>
                  <option value={3}>3 - Acceptable</option>
                  <option value={2}>2 - Marginal</option>
                  <option value={1}>1 - Negative Fit</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Communication Skills (1-5)</label>
                <select
                  value={communicationRating}
                  onChange={(e) => setCommunicationRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value={5}>5 - Articulate & Persuasive</option>
                  <option value={4}>4 - Clear & Effective</option>
                  <option value={3}>3 - Adequate</option>
                  <option value={2}>2 - Unclear</option>
                  <option value={1}>1 - Poor</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Problem Solving (1-5)</label>
                <select
                  value={problemSolvingRating}
                  onChange={(e) => setProblemSolvingRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-800"
                >
                  <option value={5}>5 - Highly Analytical</option>
                  <option value={4}>4 - Sound Logic</option>
                  <option value={3}>3 - Moderate</option>
                  <option value={2}>2 - Struggled</option>
                  <option value={1}>1 - Ineffective</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Overall Recommendation</label>
              <select
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-brand-700"
              >
                <option value="STRONG_HIRE">🌟 Strong Hire — Prioritize Offer</option>
                <option value="HIRE">✅ Hire — Candidate Meets Standards</option>
                <option value="NO_HIRE">❌ No Hire — Skill or Fit Gap</option>
                <option value="STRONG_NO_HIRE">🚫 Strong No Hire</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Interviewer Feedback Notes & Evidence</label>
              <textarea
                rows={3}
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                placeholder="Provide specific behavioral observations and technical verification evidence..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInterviewForScorecard(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold btn-press"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Submit Official Scorecard
              </button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
}
