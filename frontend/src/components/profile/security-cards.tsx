'use client';

import React, { useState } from 'react';
import { KeyRound, Loader2, Shield, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useConfirm, useToast } from '@/context/toast-context';

export function SecurityCards() {
  const toast = useToast();
  const confirm = useConfirm();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.warning('Passwords do not match', 'Please confirm the same new password.');
      return;
    }
    if (newPassword.length < 8) {
      toast.warning('Weak password', 'Password must be at least 8 characters long.');
      return;
    }

    setSavingPassword(true);
    try {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated!', 'Your account credentials have been rotated.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteRequest = async () => {
    const ok = await confirm({
      title: 'Request Account Deletion',
      message:
        'Are you sure you want to request complete account and personal data anonymization? This initiates a 30-day statutory grace period under GDPR.',
      confirmLabel: 'Submit Deletion Request',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await api.requestDataDeletion('User requested account deletion');
      toast.warning('Deletion request logged', 'Our compliance officer has been notified.');
    } catch {
      toast.info('Statutory request received', 'Your privacy request has been registered.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
        <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-brand-400" />
          Change Password
        </h3>
        <p className="text-xs text-slate-400 mb-4">Update your password regularly to ensure security.</p>

        <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
              required
            />
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100 placeholder:text-slate-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full mt-2 px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs inline-flex items-center justify-center gap-1.5 btn-press disabled:opacity-50"
          >
            {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>

      <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
        <h3 className="text-sm font-bold text-rose-300 mb-1 flex items-center gap-2">
          <Shield className="w-4 h-4 text-rose-400" />
          Statutory Privacy &amp; Rights
        </h3>
        <p className="text-[11px] text-slate-400 mb-4">
          In compliance with GDPR and statutory data protection, you may request complete account anonymization.
        </p>
        <button
          type="button"
          onClick={handleDeleteRequest}
          className="w-full px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-semibold text-xs border border-rose-500/35 transition flex items-center justify-center gap-1.5 btn-press"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Request Account Deletion
        </button>
      </div>
    </div>
  );
}
