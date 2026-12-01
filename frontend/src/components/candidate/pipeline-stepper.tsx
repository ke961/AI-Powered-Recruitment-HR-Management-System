'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { CANDIDATE_STEPPER_STAGES } from '@/constants/pipeline';

export function PipelineStepper({ currentStage }: { currentStage: string }) {
  const currentIdx = CANDIDATE_STEPPER_STAGES.indexOf(currentStage as any);

  return (
    <div className="py-2">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-800 -z-0" />
        {CANDIDATE_STEPPER_STAGES.map((step, idx) => {
          const isComplete = currentIdx >= idx;
          const isCurrent = currentStage === step;

          return (
            <div key={step} className="flex flex-col items-center relative z-10">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 shadow-xs tabular-nums ${
                  isCurrent
                    ? 'bg-brand-600 text-white ring-4 ring-brand-500/25 shadow-glow animate-pulse-glow scale-110'
                    : isComplete
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {isComplete ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : idx + 1}
              </div>
              <span
                className={`text-[10px] mt-1.5 font-bold uppercase tracking-tight ${
                  isCurrent ? 'text-brand-300' : isComplete ? 'text-slate-200' : 'text-slate-500'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
