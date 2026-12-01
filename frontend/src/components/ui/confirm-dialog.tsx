'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './modal';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

export function ConfirmDialog({
  options,
  onResolve,
}: {
  options: ConfirmOptions | null;
  onResolve: (confirmed: boolean) => void;
}) {
  return (
    <Modal
      isOpen={!!options}
      onClose={() => onResolve(false)}
      title={options?.title}
      maxWidth="sm"
      icon={
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
            options?.variant === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-600'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
        </div>
      }
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onResolve(false)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition btn-press"
          >
            {options?.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => onResolve(true)}
            className={`px-4 py-2 rounded-xl font-semibold text-xs text-white shadow-xs transition btn-press ${
              options?.variant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-brand-600 hover:bg-brand-700'
            }`}
          >
            {options?.confirmLabel || 'Confirm'}
          </button>
        </div>
      }
    >
      <p className="text-xs text-slate-600 leading-relaxed">{options?.message}</p>
    </Modal>
  );
}
