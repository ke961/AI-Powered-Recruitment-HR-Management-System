'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Modal } from '@/components/ui/modal';
import { TableSkeleton } from '@/components/ui/skeleton';
import { useConfirm, useToast } from '@/context/toast-context';
import { api, JobPosting } from '@/lib/api';
import {
  Briefcase,
  Plus,
  Trash2,
  KanbanSquare,
  Loader2,
} from 'lucide-react';

export default function ManageJobsPage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Job Form State
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('San Francisco, CA / Remote');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [experienceLevel, setExperienceLevel] = useState('MID');
  const [salaryMin, setSalaryMin] = useState<number>(120000);
  const [salaryMax, setSalaryMax] = useState<number>(150000);
  const [skills, setSkills] = useState('TypeScript, Next.js, NestJS, PostgreSQL');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [isCreating, setIsCreating] = useState(false);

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await api.createJob({
        title,
        department,
        location,
        employmentType,
        experienceLevel,
        salaryMin: Number(salaryMin),
        salaryMax: Number(salaryMax),
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        description,
        requirements,
        status: 'PUBLISHED',
      });
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setRequirements('');
      toast.success('Vacancy published!', `"${title}" is now live on the career board.`);
      loadJobs(false);
    } catch (err: any) {
      toast.error('Failed to publish vacancy', err.message);
    } finally {
      setIsCreating(false);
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
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Job Posting Management</h1>
            <p className="text-xs text-slate-500 mt-1">Publish, update, and monitor recruitment vacancies.</p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-xs hover:bg-brand-700 transition shadow-sm btn-press"
          >
            <Plus className="w-4 h-4" />
            Create New Vacancy
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 animate-fade-in">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <div className="text-base font-bold text-slate-800">No job requisitions created</div>
            <p className="text-xs text-slate-500 mt-1">Click &ldquo;Create New Vacancy&rdquo; to publish your first role.</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Job Title & Role</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Applicants</th>
                    <th className="px-6 py-3.5">Created Date</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{job.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>{job.location}</span> • <span>{job.employmentType.replace('_', ' ')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{job.department}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                            job.status === 'PUBLISHED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : job.status === 'DRAFT'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">
                        {job.applicationsCount || 0} candidates
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-[11px]">
                        {new Date(job.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href="/pipeline"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition btn-press"
                            title="View Kanban Pipeline"
                          >
                            <KanbanSquare className="w-4 h-4" />
                          </Link>

                          {job.status === 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'CLOSED')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-100 transition btn-press"
                            >
                              Close
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'PUBLISHED')}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50 transition btn-press"
                            >
                              Publish
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(job.id, job.title)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition btn-press"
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

        {/* Create Job Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create New Job Posting"
          maxWidth="lg"
        >
          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Job Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Machine Learning Engineer"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Product & Design">Product & Design</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Employment Type</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERNSHIP">Internship</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="JUNIOR">Junior Level</option>
                  <option value="MID">Mid Level</option>
                  <option value="SENIOR">Senior Level</option>
                  <option value="LEAD">Lead / Principal</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Target Skills (comma separated)</label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Min Salary ($)</label>
                <input
                  type="number"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Salary ($)</label>
                <input
                  type="number"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Job Description</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide detailed responsibilities and role summary..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Key Requirements (Optional)</label>
              <textarea
                rows={2}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Years of experience, core tech stack, education..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition btn-press"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreating}
                className="px-5 py-2 rounded-xl bg-brand-600 text-white font-semibold shadow-sm hover:bg-brand-700 disabled:opacity-50 inline-flex items-center gap-1.5 transition btn-press"
              >
                {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {isCreating ? 'Publishing...' : 'Publish Vacancy'}
              </button>
            </div>
          </form>
        </Modal>
      </main>
    </div>
  );
}
