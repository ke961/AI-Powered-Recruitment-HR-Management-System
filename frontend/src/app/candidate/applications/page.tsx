'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useConfirm, useToast } from '@/context/toast-context';
import { AuthGuard } from '@/components/auth-guard';
import { ListSkeleton } from '@/components/ui/skeleton';
import { ApplicationCard } from '@/components/candidate/application-card';
import type { Application } from '@/types';
import { Briefcase } from 'lucide-react';

function CandidateApplicationsContent() {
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
      toast.success(
        decision === 'ACCEPTED' ? 'Offer Accepted' : 'Offer Declined',
        decision === 'ACCEPTED'
          ? 'Your onboarding profile will be prepared shortly.'
          : 'Your response has been shared with the hiring team.',
      );
      loadMyApplications(false);
    } catch (e: any) {
      toast.error('Response failed', e.message);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 tracking-tight">My Job Applications</h1>
            <p className="text-xs text-slate-500 mt-1">
              Track your application statuses, scheduled interviews, and incoming job offers.
            </p>
          </div>

          <Link
            href="/jobs"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition shadow-sm btn-press"
          >
            Browse Open Positions
          </Link>
        </div>

        {loading ? (
          <ListSkeleton count={3} />
        ) : applications.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 animate-fade-in">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No applications submitted yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Find open positions matching your skills and apply in seconds with your resume.
            </p>
            <Link
              href="/jobs"
              className="mt-4 inline-block px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition btn-press"
            >
              Explore Vacancies
            </Link>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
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
