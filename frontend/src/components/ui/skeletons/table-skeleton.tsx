'use client';

import React from 'react';
import { Skeleton } from './skeleton-box';

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-[#0d121f] rounded-3xl border border-slate-800 overflow-hidden shadow-xs animate-fade-in">
      <div className="bg-slate-900/60 border-b border-slate-800 px-6 py-4 flex gap-6">
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={idx} className="h-3.5 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-slate-800/80">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="px-6 py-4 flex items-center gap-6">
            {Array.from({ length: cols }).map((_, cIdx) => (
              <Skeleton key={cIdx} className={`h-4 flex-1 ${cIdx === 0 ? 'max-w-[180px]' : ''}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
