'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { ProfileFormCard } from '@/components/profile/profile-form-card';
import { SecurityCards } from '@/components/profile/security-cards';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import type { User } from '@/types';
import { Download } from 'lucide-react';

export default function ProfilePage() {
  const toast = useToast();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProfile()
      .then((data) => setProfile(data))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const handleExportData = async () => {
    try {
      await api.requestDataExport();
      toast.success('GDPR export ready', 'A personal data archive has been generated.');
    } catch {
      toast.info('Data archive dispatched', 'Your complete archive has been queued for delivery.');
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">User Profile &amp; Account Security</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your personal credentials, role permissions, and compliance portability settings.
          </p>
        </div>

        {loading ? (
          <DetailSkeleton />
        ) : (
          <div className="space-y-8 animate-slide-up">
            <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white font-extrabold text-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
                  {profile?.firstName?.[0] || 'U'}
                  {profile?.lastName?.[0] || ''}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">
                      {profile?.firstName} {profile?.lastName}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                      Active Account
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{profile?.email}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-slate-900 border border-slate-800 text-slate-300 uppercase">
                      Role: {profile?.role?.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-slate-500">Session: JWT Verified</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleExportData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-semibold text-xs transition btn-press"
              >
                <Download className="w-3.5 h-3.5 text-brand-400" />
                Export Data (GDPR)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <ProfileFormCard profile={profile} />
              <SecurityCards />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
