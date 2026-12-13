'use client';

import React, { useState } from 'react';
import { CheckCircle2, CheckSquare } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface HiredOnboardingCardProps {
  tasks: any[];
  onTasksChange: (nextTasks: any[]) => void;
}

export function HiredOnboardingCard({ tasks, onTasksChange }: HiredOnboardingCardProps) {
  const toast = useToast();
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const handleToggle = async (taskId: string) => {
    const previous = tasks;
    const optimistic = tasks.map((t) =>
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t,
    );
    onTasksChange(optimistic);
    setBusyTaskId(taskId);

    try {
      await api.toggleOnboardingTask(taskId);
    } catch (e: any) {
      onTasksChange(previous);
      toast.error('Could not update task', e.message || 'Please try again.');
    } finally {
      setBusyTaskId(null);
    }
  };

  return (
    <div className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs flex flex-col">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-brand-400" />
          <div>
            <h3 className="text-base font-bold text-white">Your Onboarding Checklist</h3>
            <p className="text-xs text-slate-400">Complete your joining steps and compliance tasks</p>
          </div>
        </div>
        <span className="text-xs font-extrabold text-brand-400 tabular-nums">
          {progressPercent}% ({completedCount}/{tasks.length})
        </span>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden mb-5">
        <div
          className="bg-gradient-to-r from-brand-600 via-brand-400 to-emerald-400 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {tasks.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-800 rounded-2xl">
          No onboarding tasks assigned yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 overflow-hidden bg-slate-950/40">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              disabled={busyTaskId === task.id}
              onClick={() => handleToggle(task.id)}
              className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-slate-800/40 transition group disabled:opacity-70"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {task.isCompleted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <div className="w-5 h-5 rounded-lg border-2 border-slate-700 group-hover:border-brand-400 transition" />
                  )}
                </div>
                <div>
                  <div
                    className={`text-xs font-bold transition-colors ${
                      task.isCompleted ? 'line-through text-slate-500' : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </div>
                  {task.description && (
                    <div className="text-[11px] text-slate-400 mt-0.5">{task.description}</div>
                  )}
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-slate-300 shrink-0">
                {task.category}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
