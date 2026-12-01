'use client';

import React, { useState } from 'react';
import { XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { REJECTION_REASONS } from '@/constants/pipeline';

interface RejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, notes: string) => Promise<void>;
}

export function RejectionModal({ isOpen, onClose, onConfirm }: RejectionModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>(REJECTION_REASONS[0]);
  const [notes, setNotes] = useState('');

  const handleConfirm = async () => {
    await onConfirm(selectedReason, notes);
    setNotes('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="md"
      title="Record Rejection Reason"
      icon={<XCircle className="w-5 h-5 text-rose-400" />}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs hover:bg-slate-700 transition btn-press"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 transition shadow-xs btn-press"
          >
            Confirm Rejection
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <p className="text-slate-400">
          Please specify the statutory justification for declining this candidate application for audit records.
        </p>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Primary Reason</label>
          <select
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
          >
            {REJECTION_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Additional Recruiter Notes (Optional)</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Specific feedback or evaluation findings..."
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
          />
        </div>
      </div>
    </Modal>
  );
}
