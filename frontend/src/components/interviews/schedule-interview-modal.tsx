'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  applications: any[];
  onScheduled: () => void;
}

export function ScheduleInterviewModal({
  isOpen,
  onClose,
  applications,
  onScheduled,
}: ScheduleInterviewModalProps) {
  const toast = useToast();
  const [selectedAppId, setSelectedAppId] = useState('');
  const [type, setType] = useState('TECHNICAL');
  const [scheduledAt, setScheduledAt] = useState('2026-12-05T15:00');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/hfa-interview-session');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (applications.length > 0 && !selectedAppId) {
      setSelectedAppId(applications[0].id);
    }
  }, [applications, selectedAppId]);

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
      setNotes('');
      toast.success('Interview scheduled', 'Calendar invite and meeting link dispatched.');
      onClose();
      onScheduled();
    } catch (e: any) {
      toast.error('Scheduling failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule Interview Round" maxWidth="lg">
      <form onSubmit={handleSchedule} className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-slate-300 block mb-1">Select Candidate Application</label>
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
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
            <label className="font-bold text-slate-300 block mb-1">Interview Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
            >
              <option value="SCREENING">Initial Screening</option>
              <option value="TECHNICAL">Technical Assessment</option>
              <option value="BEHAVIORAL">Culture / Behavioral</option>
              <option value="FINAL">Executive / Final Round</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Date &amp; Time</label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
              required
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Virtual Meeting Link (Google Meet / Zoom)</label>
          <input
            type="url"
            value={meetingLink}
            onChange={(e) => setMeetingLink(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
            required
          />
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Interviewer Preparation Notes</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Focus areas: System design, concurrency, culture alignment..."
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 transition btn-press"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl btn-shimmer font-semibold inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Confirm &amp; Dispatch Invite
          </button>
        </div>
      </form>
    </Modal>
  );
}
