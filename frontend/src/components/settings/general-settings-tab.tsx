'use client';

import React, { useState } from 'react';
import { Building, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface GeneralSettingsTabProps {
  initialAutoShortlistScore: number;
  initialEnableAiScreening: boolean;
}

export function GeneralSettingsTab({
  initialAutoShortlistScore,
  initialEnableAiScreening,
}: GeneralSettingsTabProps) {
  const toast = useToast();
  const [autoShortlistScore, setAutoShortlistScore] = useState(initialAutoShortlistScore);
  const [enableAiScreening, setEnableAiScreening] = useState(initialEnableAiScreening);
  const [companyName, setCompanyName] = useState('HireFlow Enterprise Technologies');
  const [companyWebsite, setCompanyWebsite] = useState('https://hireflow.ai');
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.updateCompanySettings({
        autoShortlistScore: Number(autoShortlistScore),
        enableAiScreening,
      });
      toast.success('Settings saved', 'AI resume screening preferences updated.');
    } catch (e: any) {
      toast.error('Save failed', e.message);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <form onSubmit={handleSave} className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-400" />
          <h3 className="text-base font-bold text-white">AI Resume Screening Engine Configuration</h3>
        </div>

        <div className="space-y-4 text-xs">
          <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-slate-800 cursor-pointer hover:border-brand-500/40 transition">
            <div>
              <div className="font-bold text-slate-100">Enable Automated AI Screening</div>
              <div className="text-slate-400 mt-0.5">
                Automatically trigger text extraction and skill match evaluation upon CV upload.
              </div>
            </div>
            <input
              type="checkbox"
              checked={enableAiScreening}
              onChange={(e) => setEnableAiScreening(e.target.checked)}
              className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
            />
          </label>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-100">Auto-Shortlist Recommendation Threshold</label>
              <span className="font-extrabold text-brand-400 text-sm tabular-nums">{autoShortlistScore}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={autoShortlistScore}
              onChange={(e) => setAutoShortlistScore(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>50% (Permissive)</span>
              <span>80% (Recommended)</span>
              <span>95% (Strict)</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2 rounded-xl btn-shimmer font-semibold text-xs inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Configuration
          </button>
        </div>
      </form>

      <div className="bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2">
          <Building className="w-5 h-5 text-brand-400" />
          <h3 className="text-base font-bold text-white">Company Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Company Entity Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
            />
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Corporate Website</label>
            <input
              type="url"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 font-medium text-slate-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
