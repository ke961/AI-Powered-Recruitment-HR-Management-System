'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItemData {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration: number;
}

const TOAST_STYLES: Record<
  ToastType,
  { border: string; iconBg: string; bar: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  success: {
    border: 'border-emerald-200',
    iconBg: 'bg-emerald-50 text-emerald-600',
    bar: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-200',
    iconBg: 'bg-rose-50 text-rose-600',
    bar: 'bg-rose-500',
    Icon: XCircle,
  },
  warning: {
    border: 'border-amber-200',
    iconBg: 'bg-amber-50 text-amber-600',
    bar: 'bg-amber-500',
    Icon: AlertTriangle,
  },
  info: {
    border: 'border-brand-200',
    iconBg: 'bg-brand-50 text-brand-600',
    bar: 'bg-brand-500',
    Icon: Info,
  },
};

export function ToastCard({ item, onDismiss }: { item: ToastItemData; onDismiss: (id: string) => void }) {
  const style = TOAST_STYLES[item.type];
  const Icon = style.Icon;

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden bg-white/95 backdrop-blur-md rounded-2xl border ${style.border} p-3.5 shadow-xl flex items-start gap-3 animate-slide-up`}
    >
      <div className={`w-8 h-8 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="text-xs font-bold text-slate-900 leading-snug">{item.title}</div>
        {item.description && (
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{item.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
      >
        <X className="w-3.5 h-3.5" />
      </button>
      <div
        className={`absolute bottom-0 left-0 right-0 h-0.5 origin-left ${style.bar} animate-toast-progress`}
        style={{ animationDuration: `${item.duration}ms` }}
      />
    </div>
  );
}
