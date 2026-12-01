'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import type { JobPosting } from '@/types';
import { Briefcase, Search, X, Loader2, Sparkles } from 'lucide-react';

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      setIsFetching(true);
      try {
        const query = new URLSearchParams();
        if (debouncedSearch.trim()) query.set('search', debouncedSearch.trim());
        if (selectedDept !== 'ALL') query.set('department', selectedDept);
        if (selectedType !== 'ALL') query.set('employmentType', selectedType);

        const res = await api.getPublicJobs(query.toString());
        if (active) setJobs(res.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        if (active) {
          setInitialLoading(false);
          setIsFetching(false);
        }
      }
    };

    fetchJobs();
    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedDept, selectedType]);

  const departments = ['ALL', 'Engineering', 'Product & Design', 'Marketing', 'Sales'];
  const employmentTypes = [
    { id: 'ALL', label: 'Any Type' },
    { id: 'FULL_TIME', label: 'Full-Time' },
    { id: 'PART_TIME', label: 'Part-Time' },
    { id: 'CONTRACT', label: 'Contract' },
  ];

  return (
    <div className="flex-1 bg-[#07090e]">
      {/* Executive Career Banner */}
      <div className="relative overflow-hidden bg-[#0a0e18] bg-grid-slate border-b border-slate-800/80 py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 w-80 h-80 rounded-full bg-brand-600/15 blur-3xl animate-float-slow"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/15 border border-brand-500/35 text-brand-300 text-[11px] font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              Careers at HireFlow Tech
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Open Positions &amp; Opportunities
            </h1>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Submit your resume in seconds for transparent, human-reviewed skill evaluation and track every stage from application to offer.
            </p>
          </div>

          {!initialLoading && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-semibold text-slate-200 self-start md:self-auto tabular-nums shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              {jobs.length} {jobs.length === 1 ? 'Open Role' : 'Open Roles'}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Filters */}
        <div className="bg-[#0d121f]/90 backdrop-blur-md p-4 rounded-2xl border border-slate-800/90 shadow-xs mb-8 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search by job title, skill (TypeScript, Python, Figma)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-16 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                {isFetching && !initialLoading && <Loader2 className="w-4 h-4 animate-spin text-brand-400" />}
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full lg:w-auto pb-1 lg:pb-0">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition btn-press ${
                    selectedDept === dept
                      ? 'bg-brand-600 text-white shadow-glow'
                      : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {dept === 'ALL' ? 'All Departments' : dept}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              Commitment:
            </span>
            {employmentTypes.map((et) => (
              <button
                key={et.id}
                type="button"
                onClick={() => setSelectedType(et.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition btn-press ${
                  selectedType === et.id
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {et.label}
              </button>
            ))}
          </div>
        </div>

        {initialLoading ? (
          <CardGridSkeleton count={6} />
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Briefcase className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-semibold text-white">No vacancies match your criteria</div>
            <p className="text-xs text-slate-400 mt-1">
              Try broadening your keyword search or clearing active department filters.
            </p>
            {(search || selectedDept !== 'ALL' || selectedType !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedDept('ALL');
                  setSelectedType('ALL');
                }}
                className="mt-4 px-4 py-2 rounded-xl btn-shimmer text-xs font-semibold btn-press"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 animate-stagger ${
              isFetching ? 'opacity-70' : 'opacity-100'
            }`}
          >
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
