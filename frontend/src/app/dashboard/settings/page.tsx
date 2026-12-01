'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { ListSkeleton } from '@/components/ui/skeleton';
import { GeneralSettingsTab } from '@/components/settings/general-settings-tab';
import { DepartmentsTab } from '@/components/settings/departments-tab';
import { ComplianceTab } from '@/components/settings/compliance-tab';
import { api } from '@/lib/api';
import { Building, Sparkles, ShieldAlert } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'DEPARTMENTS' | 'COMPLIANCE'>('GENERAL');
  const [departments, setDepartments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoShortlistScore, setAutoShortlistScore] = useState(85);
  const [enableAiScreening, setEnableAiScreening] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const [comp, depts, logs] = await Promise.all([
          api.getCompanySettings().catch(() => null),
          api.getDepartments().catch(() => []),
          api.getAuditLogs().catch(() => []),
        ]);
        setDepartments(depts || []);
        setAuditLogs(logs || []);
        if (comp?.settings) {
          setAutoShortlistScore(comp.settings.autoShortlistScore || 85);
          setEnableAiScreening(comp.settings.enableAiScreening ?? true);
        }
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Organization &amp; Compliance Settings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure company departments, AI resume matching parameters, and statutory GDPR audit logging.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('GENERAL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 btn-press ${
              activeTab === 'GENERAL'
                ? 'bg-brand-600 text-white shadow-glow'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            General &amp; AI Parameters
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('DEPARTMENTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 tabular-nums btn-press ${
              activeTab === 'DEPARTMENTS'
                ? 'bg-brand-600 text-white shadow-glow'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Departments &amp; Teams ({departments.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('COMPLIANCE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 tabular-nums btn-press ${
              activeTab === 'COMPLIANCE'
                ? 'bg-brand-600 text-white shadow-glow'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Audit Logs &amp; Compliance ({auditLogs.length})
          </button>
        </div>

        {loading ? (
          <ListSkeleton count={3} />
        ) : (
          <div className="max-w-4xl">
            {activeTab === 'GENERAL' && (
              <GeneralSettingsTab
                initialAutoShortlistScore={autoShortlistScore}
                initialEnableAiScreening={enableAiScreening}
              />
            )}
            {activeTab === 'DEPARTMENTS' && (
              <DepartmentsTab departments={departments} onRefreshDepartments={setDepartments} />
            )}
            {activeTab === 'COMPLIANCE' && <ComplianceTab auditLogs={auditLogs} />}
          </div>
        )}
      </main>
    </div>
  );
}
