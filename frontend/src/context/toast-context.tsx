'use client';

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { Modal } from '@/components/ui/modal';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration: number;
}

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

interface FeedbackContextType {
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
    warning: (title: string, description?: string) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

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

/**
 * Global provider for non-blocking toast notifications and accessible confirmation dialogs.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const confirmResolverRef = useRef<((confirmed: boolean) => void) | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, description?: string, duration = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description, duration }]);
      setTimeout(() => dismissToast(id), duration);
    },
    [dismissToast],
  );

  const toast = {
    success: (title: string, description?: string) => addToast('success', title, description),
    error: (title: string, description?: string) => addToast('error', title, description, 5000),
    info: (title: string, description?: string) => addToast('info', title, description),
    warning: (title: string, description?: string) => addToast('warning', title, description, 4500),
  };

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
      setConfirmState(options);
    });
  }, []);

  const resolveConfirm = (result: boolean) => {
    confirmResolverRef.current?.(result);
    confirmResolverRef.current = null;
    setConfirmState(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Floating Toast Viewport */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type];
          const Icon = style.Icon;
          return (
            <div
              key={item.id}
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
                onClick={() => dismissToast(item.id)}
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
        })}
      </div>

      {/* Global Confirmation Dialog */}
      <Modal
        isOpen={!!confirmState}
        onClose={() => resolveConfirm(false)}
        title={confirmState?.title}
        maxWidth="sm"
        icon={
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              confirmState?.variant === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-600'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
          </div>
        }
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => resolveConfirm(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition btn-press"
            >
              {confirmState?.cancelLabel || 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => resolveConfirm(true)}
              className={`px-4 py-2 rounded-xl font-semibold text-xs text-white shadow-xs transition btn-press ${
                confirmState?.variant === 'danger'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-brand-600 hover:bg-brand-700'
              }`}
            >
              {confirmState?.confirmLabel || 'Confirm'}
            </button>
          </div>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">{confirmState?.message}</p>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx.toast;
}

export function useConfirm() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useConfirm must be used within a ToastProvider');
  }
  return ctx.confirm;
}
