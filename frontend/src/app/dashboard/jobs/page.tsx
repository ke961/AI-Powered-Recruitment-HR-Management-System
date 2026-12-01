'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { TableSkeleton } from '@/components/ui/skeleton';
import { CreateJobModal } from '@/components/jobs/create-job-modal';
import { useConfirm, useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import type { JobPosting } from '@/types';
import { Briefcase, Plus, Trash2, KanbanSquare } from 'lucide-react';

export default function ManageJobsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadJobs(true);
  }, []);

  const loadJobs = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const res = await api.getAdminJobs();
      setJobs(res.data || []);
    } catch (e: any) {
      toast.error('Failed to load jobs', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const prev = jobs;
    setJobs((list) => list.map((j) => (j.id === id ? { ...j, status: status as any } : j)));
    try {
      await api.updateJobStatus(id, status);
      toast.success('Status updated', `Vacancy status set to ${status}.`);
      loadJobs(false);
    } catch (e: any) {
      setJobs(prev);
      toast.error('Status update failed', e.message);
    }
  };

  const handleDelete = async (id: string, jobTitle: string) => {
    const ok = await confirm({
      title: 'Delete Job Posting',
      message: `Are you sure you want to delete "${jobTitle}"? Associated records may also be affected.`,
      confirmLabel: 'Delete Vacancy',
      variant: 'danger',
    });
    if (!ok) return;

    const prev = jobs;
    setJobs((list) => list.filter((j) => j.id !== id));
    try {
      await api.deleteJob(id);
      toast.info('Vacancy deleted', `"${jobTitle}" was removed.`);
      loadJobs(false);
    } catch (e: any) {
      setJobs(prev);
      toast.error('Could not delete vacancy', e.message);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Job Posting Management</h1>
            <p className="text-xs text-slate-400 mt-1">Publish, update, and monitor recruitment vacancies.</p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-shimmer font-semibold text-xs btn-press"
          >
            <Plus className="w-4 h-4" />
            Create New Vacancy
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No job requisitions created</div>
            <p className="text-xs text-slate-400 mt-1">Click &ldquo;Create New Vacancy&rdquo; to publish your first role.</p>
          </div>
        ) : (
          <div className="bg-[#0d121f]/95 rounded-3xl border border-slate-800/90 overflow-hidden shadow-xs animate-slide-up">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/70 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Job Title &amp; Role</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Applicants</th>
                    <th className="px-6 py-3.5">Created Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-white">{job.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>{job.location}</span> • <span>{job.employmentType.replace('_', ' ')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{job.department}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors border ${
                            job.status === 'PUBLISHED'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : job.status === 'DRAFT'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-white tabular-nums">{job.applicationsCount || 0} candidates</td>
                      <td className="px-6 py-4 text-slate-400 text-[11px] tabular-nums">{new Date(job.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href="/pipeline"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-300 hover:bg-brand-500/15 transition btn-press"
                            title="View Kanban Pipeline"
                          >
                            <KanbanSquare className="w-4 h-4" />
                          </Link>

                          {job.status === 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'CLOSED')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-300 hover:bg-slate-800 transition btn-press"
                            >
                              Close
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'PUBLISHED')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/15 transition btn-press"
                            >
                              Publish
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(job.id, job.title)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 transition btn-press"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <CreateJobModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => loadJobs(false)}
        />
      </main>
    </div>
  );
}
