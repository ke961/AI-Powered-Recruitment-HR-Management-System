'use client';

import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { PIPELINE_STAGES } from '@/constants/pipeline';
import { toStringArray } from '@/lib/formatters';
import type { Application } from '@/types';

interface KanbanCardProps {
  application: Application;
  stageId: string;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent, appId: string) => void;
  onDragEnd: () => void;
  onSelect: (app: Application) => void;
  onMoveStage: (appId: string, targetStage: string) => void;
}

export function KanbanCard({
  application,
  stageId,
  isDragging,
  onDragStart,
  onDragEnd,
  onSelect,
  onMoveStage,
}: KanbanCardProps) {
  const aiScore = application.aiAnalysis?.overallMatchScore;
  const scoreBg = !aiScore
    ? 'bg-slate-800 text-slate-400 border border-slate-700'
    : aiScore >= 80
    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
    : aiScore >= 60
    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
    : 'bg-rose-500/15 text-rose-300 border border-rose-500/35';

  const firstName = application.candidate?.user?.firstName || '';
  const lastName = application.candidate?.user?.lastName || '';
  const initials = `${firstName[0] || 'C'}${lastName[0] || ''}`.toUpperCase();
  const skills = toStringArray(application.candidate?.skills);

  return (
    <div
      draggable={true}
      onDragStart={(e) => onDragStart(e, application.id)}
      onDragEnd={onDragEnd}
      onClick={() => onSelect(application)}
      className={`bg-[#111829]/95 rounded-2xl p-3.5 border border-slate-800 hover:border-brand-500/60 shadow-xs hover:shadow-[0_12px_28px_-10px_rgba(139,92,246,0.45)] transition-all duration-200 ease-out cursor-grab active:cursor-grabbing group ${
        isDragging ? 'opacity-45 scale-95 rotate-2 border-dashed border-brand-400 shadow-glow' : 'hover:-translate-y-1'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 shadow-sm shadow-brand-500/30">
            {initials}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-100 group-hover:text-brand-300 transition truncate">
              {firstName} {lastName}
            </h4>
            <div className="text-[11px] text-slate-400 truncate">{application.job?.title}</div>
          </div>
        </div>

        {aiScore ? (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap inline-flex items-center gap-1 tabular-nums ${scoreBg}`}>
            <Sparkles className="w-2.5 h-2.5" />
            {aiScore}%
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800 text-slate-400 border border-slate-700">New</span>
        )}
      </div>

      {skills.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {skills.slice(0, 3).map((s) => (
            <span key={s} className="px-1.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-medium">
              {s}
            </span>
          ))}
          {skills.length > 3 && (
            <span className="px-1 py-0.5 text-[10px] text-slate-500 font-medium">+{skills.length - 3}</span>
          )}
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
        <span className="text-slate-500 tabular-nums">{new Date(application.appliedAt).toLocaleDateString()}</span>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {stageId !== 'APPLIED' && (
            <button
              type="button"
              onClick={() => {
                const idx = PIPELINE_STAGES.findIndex((s) => s.id === stageId);
                if (idx > 0) onMoveStage(application.id, PIPELINE_STAGES[idx - 1].id);
              }}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white btn-press"
              title="Previous Stage"
            >
              <ArrowLeft className="w-3 h-3" />
            </button>
          )}

          {stageId !== 'HIRED' && stageId !== 'REJECTED' && (
            <button
              type="button"
              onClick={() => {
                const idx = PIPELINE_STAGES.findIndex((s) => s.id === stageId);
                if (idx >= 0 && idx < PIPELINE_STAGES.length - 1) {
                  onMoveStage(application.id, PIPELINE_STAGES[idx + 1].id);
                }
              }}
              className="p-1 rounded hover:bg-brand-500/20 text-brand-400 hover:text-brand-300 font-bold btn-press"
              title="Next Stage"
            >
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
