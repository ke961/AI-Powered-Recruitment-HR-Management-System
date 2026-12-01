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
    border: 'border-emerald-500/35',
    iconBg: 'bg-emerald-500/15 text-emerald-400',
    bar: 'bg-emerald-400',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-rose-500/35',
    iconBg: 'bg-rose-500/15 text-rose-400',
    bar: 'bg-rose-400',
    Icon: XCircle,
  },
  warning: {
    border: 'border-amber-500/35',
    iconBg: 'bg-amber-500/15 text-amber-400',
    bar: 'bg-amber-400',
    Icon: AlertTriangle,
  },
  info: {
    border: 'border-brand-500/35',
    iconBg: 'bg-brand-500/15 text-brand-400',
    bar: 'bg-brand-400',
    Icon: Info,
  },
};

export function ToastCard({ item, onDismiss }: { item: ToastItemData; onDismiss: (id: string) => void }) {
  const style = TOAST_STYLES[item.type];
  const Icon = style.Icon;

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden bg-[#0e1422]/95 backdrop-blur-xl rounded-2xl border ${style.border} p-3.5 shadow-2xl shadow-black/60 flex items-start gap-3 animate-spring-in`}
    >
      <div className={`w-8 h-8 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="text-xs font-bold text-slate-100 leading-snug">{item.title}</div>
        {item.description && (
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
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
