'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Briefcase, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { AuthGuard } from '@/components/auth-guard';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { HiredOverviewCards } from '@/components/candidate/hired-overview-cards';
import { HiredOnboardingCard } from '@/components/candidate/hired-onboarding-card';
import { HiredAttendanceCard } from '@/components/candidate/hired-attendance-card';
import { HiredLeavesCard } from '@/components/candidate/hired-leaves-card';

function HiredCandidateDashboardContent() {
  const [employee, setEmployee] = useState<any | null>(null);
  const [leavesData, setLeavesData] = useState<any | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<any | null>(null);
  const [monthlyAttendance, setMonthlyAttendance] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkspace();
  }, []);

  const loadWorkspace = async () => {
    setLoading(true);
    try {
      const emp = await api.getEmployeeMe();
      setEmployee(emp);

      const now = new Date();
      const [leaves, today, monthly] = await Promise.all([
        api.getMyLeaves().catch(() => null),
        api.getTodayAttendance().catch(() => null),
        api.getMonthlyAttendance(emp.id, now.getMonth() + 1, now.getFullYear()).catch(() => null),
      ]);
      setLeavesData(leaves);
      setTodayAttendance(today);
      setMonthlyAttendance(monthly);
    } catch {
      setEmployee(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshAttendance = async () => {
    if (!employee) return;
    const now = new Date();
    const [today, monthly] = await Promise.all([
      api.getTodayAttendance().catch(() => null),
      api.getMonthlyAttendance(employee.id, now.getMonth() + 1, now.getFullYear()).catch(() => null),
    ]);
    setTodayAttendance(today);
    setMonthlyAttendance(monthly);
  };

  const refreshLeaves = async () => {
    const leaves = await api.getMyLeaves().catch(() => null);
    setLeavesData(leaves);
  };

  return (
    <div className="flex-1 bg-[#07090e] bg-grid-slate py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/15 border border-brand-500/35 text-brand-300 text-[11px] font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              Employee Self-Service Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              My Hired Workspace &amp; Onboarding
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Automatically provisioned from your candidate profile and hiring record.
            </p>
          </div>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : !employee ? (
          <div className="text-center py-20 bg-[#0d121f]/95 rounded-3xl border border-slate-800 max-w-2xl mx-auto p-8 animate-spring-in">
            <Award className="w-12 h-12 text-brand-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-white">Your Personal Dashboard Unlocks Upon Hiring</h2>
            <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
              Once you accept a formal offer or are marked Hired in the pipeline, your employee dashboard—with onboarding tasks, attendance clock-in, and leave balances—is automatically created here.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/candidate/applications"
                className="px-4 py-2 rounded-xl btn-shimmer text-xs font-semibold btn-press"
              >
                Track My Applications
              </Link>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition btn-press"
              >
                <Briefcase className="w-3.5 h-3.5 text-brand-400" />
                Browse Open Jobs
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-slide-up">
            <HiredOverviewCards
              employee={employee}
              leaveBalance={leavesData?.balance || employee.leaveBalance}
              todayAttendance={todayAttendance}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <HiredOnboardingCard
                tasks={employee.onboardingTasks || []}
                onTasksChange={(nextTasks) =>
                  setEmployee((prev: any) => (prev ? { ...prev, onboardingTasks: nextTasks } : prev))
                }
              />
              <HiredAttendanceCard
                todayAttendance={todayAttendance}
                monthlySummary={monthlyAttendance}
                onRefreshAttendance={refreshAttendance}
              />
            </div>

            <HiredLeavesCard
              balance={leavesData?.balance || employee.leaveBalance}
              requests={leavesData?.requests || []}
              onRefreshLeaves={refreshLeaves}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default function CandidateDashboardPage() {
  return (
    <AuthGuard allowedRoles={['CANDIDATE', 'ADMIN']}>
      <HiredCandidateDashboardContent />
    </AuthGuard>
  );
}
