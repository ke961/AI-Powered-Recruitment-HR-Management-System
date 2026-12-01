'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, DollarSign, MapPin } from 'lucide-react';
import { toStringArray } from '@/lib/formatters';
import type { JobPosting } from '@/types';

export function JobCard({ job }: { job: JobPosting }) {
  const skills = toStringArray(job.skills);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 hover:border-brand-400 p-6 flex flex-col justify-between card-hover group">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-brand-50 text-brand-700 border border-brand-200">
            {job.department}
          </span>
          <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            {job.employmentType.replace('_', ' ')}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-950 group-hover:text-brand-600 transition leading-snug">
          {job.title}
        </h3>
        <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">{job.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {skills.slice(0, 4).map((skill) => (
            <span key={skill} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
              {skill}
            </span>
          ))}
          {skills.length > 4 && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium text-slate-400">
              +{skills.length - 4} more
            </span>
          )}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-500 min-w-0">
          <div className="flex items-center gap-1 text-slate-800 font-semibold tabular-nums">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            <span className="truncate">
              {job.salaryMin && job.salaryMax
                ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`
                : 'Competitive'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5 truncate">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
        </div>

        <Link
          href={`/jobs/${job.slug}`}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs group-hover:bg-brand-600 transition shadow-xs btn-press flex-shrink-0"
        >
          <span>Apply</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
