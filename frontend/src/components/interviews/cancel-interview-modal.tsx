'use client';

import React, { useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface CancelInterviewModalProps {
  interview: any | null;
  onClose: () => void;
  onCancelled: () => void;
}

export function CancelInterviewModal({ interview, onClose, onCancelled }: CancelInterviewModalProps) {
  const toast = useToast();
  const [cancelReason, setCancelReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interview) return;
    setIsSubmitting(true);
    try {
      await api.updateInterviewStatus(interview.id, 'CANCELLED', cancelReason.trim() || 'Cancelled by recruiter');
      setCancelReason('');
      toast.info('Interview cancelled', 'Status marked as cancelled in audit log.');
      onClose();
      onCancelled();
    } catch (e: any) {
      toast.error('Cancellation failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={!!interview}
      onClose={onClose}
      title="Cancel Interview Session"
      icon={<XCircle className="w-5 h-5 text-rose-400" />}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <p className="text-slate-400 leading-relaxed">
          Provide a brief reason for cancelling the interview with{' '}
          <strong className="text-white">
            {interview?.application?.candidate?.user?.firstName} {interview?.application?.candidate?.user?.lastName}
          </strong>
          .
        </p>
        <textarea
          rows={3}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="e.g. Candidate requested another slot, interviewer conflict..."
          className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
          required
        />
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 btn-press"
          >
            Keep Scheduled
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Confirm Cancellation
          </button>
        </div>
      </form>
    </Modal>
  );
}
