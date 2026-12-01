'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { ListSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { CheckSquare, CheckCircle2, Loader2 } from 'lucide-react';

export default function OnboardingPage() {
  const toast = useToast();
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [onboardingData, setOnboardingData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);

  useEffect(() => {
    api.getEmployees()
      .then((emps) => {
        setEmployees(emps || []);
        if (emps?.length > 0) {
          setSelectedEmpId(emps[0].id);
          loadOnboarding(emps[0].id, true);
        } else {
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  }, []);

  const loadOnboarding = async (empId: string, showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const data = await api.getOnboarding(empId);
      setOnboardingData(data);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (taskId: string) => {
    if (!onboardingData) return;

    // Optimistic UI toggle with recalculated progress bar
    const prev = onboardingData;
    const updatedTasks = onboardingData.tasks.map((t: any) =>
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t,
    );
    const completedCount = updatedTasks.filter((t: any) => t.isCompleted).length;
    const progressPercent = Math.round((completedCount / Math.max(updatedTasks.length, 1)) * 100);

    setOnboardingData({
      ...onboardingData,
      tasks: updatedTasks,
      completedTasks: completedCount,
      progressPercent,
    });

    try {
      await api.toggleOnboardingTask(taskId);
      loadOnboarding(selectedEmpId, false);
    } catch (e: any) {
      setOnboardingData(prev);
      toast.error('Failed to update task', e.message);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Employee Onboarding Checklist</h1>
            <p className="text-xs text-slate-400 mt-1">
              Track joining formalities, IT provisioning, and compliance tasks for new hires.
            </p>
          </div>

          {employees.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Employee:</span>
              <select
                value={selectedEmpId}
                onChange={(e) => {
                  setSelectedEmpId(e.target.value);
                  loadOnboarding(e.target.value, true);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-100"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.user?.firstName} {emp.user?.lastName} ({emp.employeeCode})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <ListSkeleton count={3} />
        ) : !onboardingData || onboardingData.totalTasks === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <CheckSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No onboarding tasks initialized</div>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Initialize the standard 5-step onboarding checklist for this employee.
            </p>
            {selectedEmpId && (
              <button
                type="button"
                disabled={initializing}
                onClick={async () => {
                  setInitializing(true);
                  try {
                    await api.initializeOnboarding(selectedEmpId);
                    toast.success('Checklist initialized', '5 standard onboarding tasks added.');
                    loadOnboarding(selectedEmpId, false);
                  } catch (e: any) {
                    toast.error('Initialization failed', e.message);
                  } finally {
                    setInitializing(false);
                  }
                }}
                className="mt-4 px-4 py-2 rounded-xl btn-shimmer font-semibold text-xs inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
              >
                {initializing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Initialize Checklist
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-slide-up">
            {/* Progress Card */}
            <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Onboarding Completion Progress
                </span>
                <span className="text-sm font-extrabold text-brand-400 tabular-nums">
                  {onboardingData.progressPercent}% Completed
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-brand-600 via-brand-400 to-fuchsia-500 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${onboardingData.progressPercent}%` }}
                />
              </div>
              <div className="mt-2 text-[11px] text-slate-400 tabular-nums">
                {onboardingData.completedTasks} of {onboardingData.totalTasks} items verified
              </div>
            </div>

            {/* Checklist items */}
            <div className="bg-[#0d121f]/95 rounded-3xl border border-slate-800/90 overflow-hidden shadow-xs divide-y divide-slate-800/80 animate-stagger">
              {onboardingData.tasks.map((task: any) => (
                <div
                  key={task.id}
                  onClick={() => handleToggle(task.id)}
                  className="p-5 flex items-start justify-between gap-4 hover:bg-slate-800/40 transition cursor-pointer group"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-0.5">
                      {task.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-spring-in" />
                      ) : (
                        <div className="w-5 h-5 rounded-lg border-2 border-slate-700 group-hover:border-brand-400 transition" />
                      )}
                    </div>
                    <div>
                      <div
                        className={`text-sm font-bold transition-colors ${
                          task.isCompleted ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </div>
                      {task.description && (
                        <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                      )}
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-slate-300">
                    {task.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
