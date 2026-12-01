'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { JobCard } from '@/components/jobs/job-card';
import type { JobPosting } from '@/types';
import { Briefcase, Search, X, Loader2 } from 'lucide-react';

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');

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
  }, [debouncedSearch, selectedDept]);

  const departments = ['ALL', 'Engineering', 'Product & Design', 'Marketing', 'Sales'];

  return (
    <div className="flex-1 bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight">Careers & Open Vacancies</h1>
          <p className="mt-2 text-sm text-slate-600">
            Explore exciting career opportunities at HireFlow Tech. Apply in seconds with your resume for instant AI compatibility analysis.
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by job title, skill (TypeScript, Python, Figma)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-16 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {isFetching && !initialLoading && <Loader2 className="w-4 h-4 animate-spin text-brand-500" />}
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-1 sm:pb-0">
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition btn-press ${
                  selectedDept === dept
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dept === 'ALL' ? 'All Roles' : dept}
              </button>
            ))}
          </div>
        </div>

        {initialLoading ? (
          <CardGridSkeleton count={6} />
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 animate-fade-in">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <div className="text-base font-semibold text-slate-800">No vacancies found</div>
            <p className="text-xs text-slate-500 mt-1">Try broadening your search keyword or department filter.</p>
            {(search || selectedDept !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedDept('ALL');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition btn-press"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-200 ${isFetching ? 'opacity-70' : 'opacity-100'}`}>
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
