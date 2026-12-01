'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, ArrowRight, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { DEMO_CREDENTIALS, DemoRoleKey } from '@/constants/demo-credentials';
import type { User } from '@/types';

interface AuthGuardProps {
  allowedRoles?: User['role'][];
  children: React.ReactNode;
}

export function AuthGuard({ allowedRoles, children }: AuthGuardProps) {
  const router = useRouter();
  const { user, isLoading, demoLogin } = useAuth();
  const [switchingRole, setSwitchingRole] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
      </div>
    );
  }

  const isAuthorized = user && (!allowedRoles || allowedRoles.includes(user.role));

  if (!isAuthorized) {
    const suggestedRoles = allowedRoles || ['ADMIN', 'RECRUITER', 'HIRING_MANAGER', 'CANDIDATE'];
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 p-6 min-h-[70vh]">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-5 animate-scale-in">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
            {user ? <ShieldAlert className="w-6 h-6 text-amber-600" /> : <Lock className="w-6 h-6 text-brand-600" />}
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {user ? 'Insufficient Role Permissions' : 'Authentication Required'}
            </h2>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-sm mx-auto">
              {user
                ? `You are currently signed in as ${user.role.replace('_', ' ')}. Switch to an authorized workspace role below to continue.`
                : 'Sign in with an account or select one of the seeded workspace profiles below to explore this view.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left pt-2">
            {(suggestedRoles as DemoRoleKey[])
              .filter((r) => r in DEMO_CREDENTIALS)
              .map((roleKey) => {
                const creds = DEMO_CREDENTIALS[roleKey];
                const isBusy = switchingRole === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    disabled={!!switchingRole}
                    onClick={async () => {
                      setSwitchingRole(roleKey);
                      try {
                        await demoLogin(roleKey);
                        router.refresh();
                      } finally {
                        setSwitchingRole(null);
                      }
                    }}
                    className="p-3 rounded-2xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 transition flex items-center justify-between text-xs btn-press disabled:opacity-60"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{creds.label.split(' ')[0]}</div>
                      <div className="text-[11px] text-slate-500">
                        {creds.label.split('(')[1]?.replace(')', '')}
                      </div>
                    </div>
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                );
              })}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-4 text-xs">
            <Link href="/login" className="font-semibold text-brand-600 hover:underline">
              Go to Login Page
            </Link>
            <span className="text-slate-300">•</span>
            <Link href="/jobs" className="font-medium text-slate-500 hover:text-slate-800">
              Browse Careers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
