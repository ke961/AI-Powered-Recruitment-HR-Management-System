'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface RescheduleModalProps {
  interview: any | null;
  onClose: () => void;
  onRescheduled: () => void;
}

export function RescheduleModal({ interview, onClose, onRescheduled }: RescheduleModalProps) {
  const toast = useToast();
  const [newScheduledAt, setNewScheduledAt] = useState('');
  const [newMeetingLink, setNewMeetingLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (interview) {
      setNewScheduledAt(new Date(interview.scheduledAt).toISOString().slice(0, 16));
      setNewMeetingLink(interview.meetingLink || '');
    }
  }, [interview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview) return;
    setIsSubmitting(true);
    try {
      await api.updateInterviewStatus(
        interview.id,
        'SCHEDULED',
        `Rescheduled to ${new Date(newScheduledAt).toLocaleString()} with link: ${newMeetingLink}`,
      );
      toast.success('Interview rescheduled', 'Participants have been updated.');
      onClose();
      onRescheduled();
    } catch (e: any) {
      toast.error('Reschedule failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={!!interview} onClose={onClose} title="Reschedule Interview" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-slate-300 block mb-1">New Date &amp; Time</label>
          <input
            type="datetime-local"
            value={newScheduledAt}
            onChange={(e) => setNewScheduledAt(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
            required
          />
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Updated Meeting Link</label>
          <input
            type="url"
            value={newMeetingLink}
            onChange={(e) => setNewMeetingLink(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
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
            Save &amp; Reschedule
          </button>
        </div>
      </form>
    </Modal>
  );
}
