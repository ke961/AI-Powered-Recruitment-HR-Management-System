'use client';

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface CreateJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateJobModal({ isOpen, onClose, onCreated }: CreateJobModalProps) {
  const toast = useToast();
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
      toast.success('Vacancy published!', `"${title}" is now live on the career board.`);
      setTitle('');
      setDescription('');
      setRequirements('');
      onClose();
      onCreated();
    } catch (err: any) {
      toast.error('Failed to publish vacancy', err.message);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Job Posting" maxWidth="lg">
      <form onSubmit={handleCreate} className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-slate-300 mb-1">Job Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Machine Learning Engineer"
            className="w-full px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            >
              <option value="Engineering">Engineering</option>
              <option value="Product & Design">Product &amp; Design</option>
              <option value="Data Science">Data Science</option>
              <option value="Marketing">Marketing</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Employment Type</label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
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
            <label className="block font-semibold text-slate-300 mb-1">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            >
              <option value="JUNIOR">Junior Level</option>
              <option value="MID">Mid Level</option>
              <option value="SENIOR">Senior Level</option>
              <option value="LEAD">Lead / Principal</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Target Skills (comma separated)</label>
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Min Salary ($)</label>
            <input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-300 mb-1">Max Salary ($)</label>
            <input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Job Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide detailed responsibilities and role summary..."
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder:text-slate-500"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-300 mb-1">Key Requirements (Optional)</label>
          <textarea
            rows={2}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Years of experience, core tech stack, education..."
            className="w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950/80 text-slate-100 placeholder:text-slate-500"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-semibold text-slate-300 hover:bg-slate-800 transition btn-press"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isCreating}
            className="px-5 py-2 rounded-xl btn-shimmer font-semibold disabled:opacity-50 inline-flex items-center gap-1.5 btn-press"
          >
            {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isCreating ? 'Publishing...' : 'Publish Vacancy'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
