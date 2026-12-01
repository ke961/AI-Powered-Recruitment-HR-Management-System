'use client';

import React from 'react';
import { Skeleton } from './skeleton-box';

export function DetailSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in">
      <Skeleton className="h-4 w-32" />
      <div className="bg-[#0d121f] rounded-3xl p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="space-y-3 flex-1">
            <div className="flex gap-2">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-11 w-40 rounded-2xl" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  );
}
