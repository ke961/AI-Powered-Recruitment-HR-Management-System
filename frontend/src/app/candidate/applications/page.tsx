'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth-context';
import { useConfirm, useToast } from '@/context/toast-context';
import { AuthGuard } from '@/components/auth-guard';
import { ListSkeleton } from '@/components/ui/skeleton';
import { ApplicationCard } from '@/components/candidate/application-card';
import type { Application } from '@/types';
import { ArrowRight, Briefcase, Sparkles } from 'lucide-react';

function CandidateApplicationsContent() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyApplications(true);
  }, []);

  const loadMyApplications = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const data = await api.getMyApplications();
      setApplications(data || []);
    } catch (e: any) {
      toast.error('Failed to load applications', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (appId: string) => {
    const ok = await confirm({
      title: 'Withdraw Application',
      message: 'Are you sure you want to withdraw this application? Recruiters will be notified and this action cannot be undone.',
      confirmLabel: 'Withdraw Application',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await api.withdrawApplication(appId);
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, stage: 'WITHDRAWN' } : a)));
      toast.info('Application withdrawn', 'Your application status has been updated.');
      loadMyApplications(false);
    } catch (e: any) {
      toast.error('Withdrawal failed', e.message);
    }
  };

  const handleOfferResponse = async (offerId: string, decision: 'ACCEPTED' | 'DECLINED', notes: string) => {
    try {
      await api.respondToOffer(offerId, decision, notes);
      if (decision === 'ACCEPTED') {
        await refreshUser();
        toast.success(
          'Offer Accepted — Welcome Aboard!',
          'Your personal employee dashboard has been created automatically.',
        );
        router.push('/candidate/dashboard');
        return;
      }
      toast.success('Offer Declined', 'Your response has been shared with the hiring team.');
      loadMyApplications(false);
    } catch (e: any) {
      toast.error('Response failed', e.message);
    }
  };

  const hasHiredApplication = applications.some((a) => a.stage === 'HIRED');

  return (
    <div className="flex-1 bg-[#07090e] bg-grid-slate py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">My Job Applications</h1>
            <p className="text-xs text-slate-400 mt-1">
              Track your application statuses, scheduled interviews, and incoming job offers.
            </p>
          </div>

          <Link
            href="/jobs"
            className="px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs btn-press"
          >
            Browse Open Positions
          </Link>
        </div>

        {hasHiredApplication && (
          <div className="mb-6 bg-gradient-to-r from-emerald-500/15 via-[#0d121f] to-brand-500/15 rounded-2xl p-4 border border-emerald-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">You&apos;re Hired — Your Personal Dashboard is Live!</div>
                <div className="text-[11px] text-slate-300">
                  Access your employee profile, onboarding checklist, attendance clock, and leave balances.
                </div>
              </div>
            </div>
            <Link
              href="/candidate/dashboard"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs whitespace-nowrap transition btn-press self-start sm:self-center"
            >
              Open My Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {loading ? (
          <ListSkeleton count={3} />
        ) : applications.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white">No applications submitted yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Find open positions matching your skills and apply in seconds with your resume.
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-block px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs btn-press"
            >
              Explore Vacancies
            </Link>
          </div>
        ) : (
          <div className="space-y-6 animate-stagger">
            {applications.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                onWithdraw={handleWithdraw}
                onRespondToOffer={handleOfferResponse}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CandidateApplicationsPage() {
  return (
    <AuthGuard allowedRoles={['CANDIDATE', 'ADMIN']}>
      <CandidateApplicationsContent />
    </AuthGuard>
  );
}
