'use client';

import React from 'react';
import { Skeleton } from './skeleton-box';

export function PipelineSkeleton() {
  return (
    <div className="flex-1 p-6 overflow-x-auto flex gap-4 items-start animate-fade-in">
      {Array.from({ length: 5 }).map((_, colIdx) => (
        <div key={colIdx} className="w-72 flex-shrink-0 rounded-2xl border border-slate-800 bg-[#0d121f] p-3 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-7 rounded-full" />
          </div>
          {Array.from({ length: colIdx === 0 ? 3 : 2 }).map((_, cardIdx) => (
            <div key={cardIdx} className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-2.5">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-14 rounded-full" />
              </div>
              <Skeleton className="h-3 w-36" />
              <div className="flex gap-1">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-14" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
