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
    ? 'bg-slate-100 text-slate-600'
    : aiScore >= 80
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    : aiScore >= 60
    ? 'bg-amber-50 text-amber-700 border border-amber-200'
    : 'bg-rose-50 text-rose-700 border border-rose-200';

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
      className={`bg-white rounded-2xl p-3.5 border border-slate-200/90 hover:border-brand-500 shadow-xs hover:shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing group ${
        isDragging ? 'opacity-40 scale-95 rotate-1 border-dashed border-brand-400' : 'hover:-translate-y-0.5'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 transition truncate">
              {firstName} {lastName}
            </h4>
            <div className="text-[11px] text-slate-500 truncate">{application.job?.title}</div>
          </div>
        </div>

        {aiScore ? (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap inline-flex items-center gap-1 tabular-nums ${scoreBg}`}>
            <Sparkles className="w-2.5 h-2.5" />
            {aiScore}%
          </span>
        ) : (
          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-100 text-slate-500">New</span>
        )}
      </div>

      {skills.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {skills.slice(0, 3).map((s) => (
            <span key={s} className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[10px] text-slate-600 font-medium">
              {s}
            </span>
          ))}
          {skills.length > 3 && (
            <span className="px-1 py-0.5 text-[10px] text-slate-400 font-medium">+{skills.length - 3}</span>
          )}
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
        <span className="text-slate-400 tabular-nums">{new Date(application.appliedAt).toLocaleDateString()}</span>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {stageId !== 'APPLIED' && (
            <button
              type="button"
              onClick={() => {
                const idx = PIPELINE_STAGES.findIndex((s) => s.id === stageId);
                if (idx > 0) onMoveStage(application.id, PIPELINE_STAGES[idx - 1].id);
              }}
              className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 btn-press"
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
              className="p-1 rounded hover:bg-brand-50 text-brand-600 hover:text-brand-700 font-bold btn-press"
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
