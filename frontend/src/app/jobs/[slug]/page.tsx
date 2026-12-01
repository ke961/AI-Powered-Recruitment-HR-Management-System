'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { ApplyJobModal } from '@/components/jobs/apply-job-modal';
import { toStringArray } from '@/lib/formatters';
import type { JobPosting } from '@/types';
import { MapPin, DollarSign, ArrowLeft } from 'lucide-react';

export default function JobDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);

  useEffect(() => {
    if (slug) {
      api.getPublicJobBySlug(slug)
        .then((res) => setJob(res))
        .catch((e) => console.error(e))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) return <DetailSkeleton />;

  if (!job) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <h2 className="text-lg font-bold text-white">Job Not Found</h2>
        <Link href="/jobs" className="mt-4 inline-block text-sm font-semibold text-brand-400 hover:underline">
          &larr; Return to career listings
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#07090e] bg-grid-slate py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 animate-spring-in">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-6 transition btn-press"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all jobs
        </Link>

        <div className="bg-[#0d121f]/95 backdrop-blur-xl rounded-3xl p-8 border border-slate-800/90 shadow-2xl mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/15 text-brand-300 border border-brand-500/35">
                  {job.department}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs text-slate-300 bg-slate-900 border border-slate-800">
                  {job.employmentType.replace('_', ' ')}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs text-slate-300 bg-slate-900 border border-slate-800">
                  {job.experienceLevel} Level
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-3">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1 tabular-nums text-slate-200 font-medium">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  {job.salaryMin && job.salaryMax
                    ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()} / year`
                    : 'Competitive Salary'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowApplyModal(true)}
              className="px-6 py-3 rounded-2xl btn-shimmer font-semibold text-sm whitespace-nowrap self-start md:self-center btn-press"
            >
              Apply for this Role
            </button>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">About the Role</h3>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>

            {job.requirements && (
              <div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">Requirements</h3>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{job.requirements}</p>
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">Target Skills &amp; Stack</h3>
              <div className="flex flex-wrap gap-2">
                {toStringArray(job.skills).map((skill) => (
                  <span key={skill} className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ApplyJobModal isOpen={showApplyModal} onClose={() => setShowApplyModal(false)} job={job} />
      </div>
    </div>
  );
}
