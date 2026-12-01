'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  applications: any[];
  onCreated: () => void;
}

export function CreateOfferModal({
  isOpen,
  onClose,
  applications,
  onCreated,
}: CreateOfferModalProps) {
  const toast = useToast();
  const [selectedAppId, setSelectedAppId] = useState('');
  const [baseSalary, setBaseSalary] = useState(140000);
  const [bonus, setBonus] = useState(15000);
  const [equity, setEquity] = useState('0.15% stock options over 4 years');
  const [joiningDate, setJoiningDate] = useState('2026-12-15');
  const [expiryDate, setExpiryDate] = useState('2026-12-05');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (applications.length > 0 && !selectedAppId) {
      setSelectedAppId(applications[0].id);
    }
  }, [applications, selectedAppId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.createOffer({
        applicationId: selectedAppId,
        baseSalary: Number(baseSalary),
        bonus: Number(bonus),
        equity,
        joiningDate: new Date(joiningDate).toISOString(),
        expiryDate: new Date(expiryDate).toISOString(),
      });
      toast.success('Formal offer created', 'Ready for managerial approval or candidate dispatch.');
      onClose();
      onCreated();
    } catch (e: any) {
      toast.error('Offer creation failed', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate Formal Job Offer" maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-300 mb-1">Select Candidate Application</label>
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.candidate?.user?.firstName} {app.candidate?.user?.lastName} — {app.job?.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Base Salary ($)</label>
            <input
              type="number"
              required
              value={baseSalary}
              onChange={(e) => setBaseSalary(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Performance Bonus ($)</label>
            <input
              type="number"
              value={bonus}
              onChange={(e) => setBonus(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Equity &amp; Options</label>
          <input
            type="text"
            value={equity}
            onChange={(e) => setEquity(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Joining Date</label>
            <input
              type="date"
              required
              value={joiningDate}
              onChange={(e) => setJoiningDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Offer Expiry Date</label>
            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-semibold text-slate-300 hover:bg-slate-800 btn-press"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl btn-shimmer font-semibold disabled:opacity-50 inline-flex items-center gap-1.5 btn-press"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isSubmitting ? 'Generating...' : 'Create Offer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
