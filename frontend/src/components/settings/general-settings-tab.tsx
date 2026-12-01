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
    <div className="space-y-6 animate-fade-in">
      <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">AI Resume Screening Engine Configuration</h3>
        </div>

        <div className="space-y-4 text-xs">
          <label className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-slate-100/70 transition">
            <div>
              <div className="font-bold text-slate-900">Enable Automated AI Screening</div>
              <div className="text-slate-500 mt-0.5">
                Automatically trigger text extraction and skill match evaluation upon CV upload.
              </div>
            </div>
            <input
              type="checkbox"
              checked={enableAiScreening}
              onChange={(e) => setEnableAiScreening(e.target.checked)}
              className="w-4 h-4 text-brand-600 rounded cursor-pointer"
            />
          </label>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-900">Auto-Shortlist Recommendation Threshold</label>
              <span className="font-extrabold text-brand-600 text-sm">{autoShortlistScore}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={autoShortlistScore}
              onChange={(e) => setAutoShortlistScore(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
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
            className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-xs transition inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {savingSettings && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Configuration
          </button>
        </div>
      </form>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
        <div className="flex items-center gap-2">
          <Building className="w-5 h-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">Company Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Company Entity Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Corporate Website</label>
            <input
              type="url"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
