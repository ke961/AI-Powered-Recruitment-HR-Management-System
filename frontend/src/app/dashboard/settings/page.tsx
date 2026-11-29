'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { api } from '@/lib/api';
import {
  Settings,
  Building,
  Sparkles,
  Plus,
  CheckCircle2,
  ShieldAlert,
  History,
  Download,
  Trash2,
  FileText,
  Clock,
  Layers,
} from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'GENERAL' | 'DEPARTMENTS' | 'COMPLIANCE'>('GENERAL');
  const [settings, setSettings] = useState<any | null>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [retentionRules, setRetentionRules] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [autoShortlistScore, setAutoShortlistScore] = useState(85);
  const [enableAiScreening, setEnableAiScreening] = useState(true);
  const [companyName, setCompanyName] = useState('HireFlow Enterprise Technologies');
  const [companyWebsite, setCompanyWebsite] = useState('https://hireflow.ai');
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const [comp, depts, logs, rules] = await Promise.all([
        api.getCompanySettings().catch(() => null),
        api.getDepartments().catch(() => []),
        api.getAuditLogs().catch(() => []),
        api.getRetentionPolicies().catch(() => null),
      ]);
      setSettings(comp);
      setDepartments(depts || []);
      setAuditLogs(logs || []);
      setRetentionRules(rules);
      if (comp?.settings) {
        setAutoShortlistScore(comp.settings.autoShortlistScore || 85);
        setEnableAiScreening(comp.settings.enableAiScreening ?? true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateCompanySettings({
        autoShortlistScore: Number(autoShortlistScore),
        enableAiScreening,
      });
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    try {
      await api.createDepartment({ name: newDeptName.trim(), description: newDeptDesc });
      setNewDeptName('');
      setNewDeptDesc('');
      const updatedDepts = await api.getDepartments();
      setDepartments(updatedDepts || []);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Organization & Compliance Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure company departments, AI resume matching parameters, and statutory GDPR audit logging.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mb-8 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('GENERAL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'GENERAL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            General & AI Parameters
          </button>

          <button
            onClick={() => setActiveTab('DEPARTMENTS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'DEPARTMENTS'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Departments & Teams ({departments.length})
          </button>

          <button
            onClick={() => setActiveTab('COMPLIANCE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'COMPLIANCE'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Audit Logs & Compliance ({auditLogs.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-xs text-slate-400">Loading settings...</div>
        ) : (
          <div className="max-w-4xl space-y-8">
            {/* TAB 1: GENERAL & AI SETTINGS */}
            {activeTab === 'GENERAL' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-600" />
                    <h3 className="text-base font-bold text-slate-900">AI Resume Screening Engine Configuration</h3>
                  </div>

                  {savedMsg && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-medium">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Settings updated successfully!
                    </div>
                  )}

                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <div>
                        <div className="font-bold text-slate-900">Enable Automated AI Screening</div>
                        <div className="text-slate-500 mt-0.5">Automatically trigger text extraction and skill match evaluation upon CV upload.</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={enableAiScreening}
                        onChange={(e) => setEnableAiScreening(e.target.checked)}
                        className="w-4 h-4 text-brand-600 rounded cursor-pointer"
                      />
                    </div>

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
                      className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-xs transition"
                    >
                      Save Configuration
                    </button>
                  </div>
                </form>

                {/* Company Profile Details */}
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
            )}

            {/* TAB 2: DEPARTMENTS & TEAMS */}
            {activeTab === 'DEPARTMENTS' && (
              <div className="space-y-6">
                {/* Department Creation Form */}
                <form onSubmit={handleCreateDept} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4 text-xs">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-brand-600" />
                    Register New Department
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Department Name</label>
                      <input
                        type="text"
                        value={newDeptName}
                        onChange={(e) => setNewDeptName(e.target.value)}
                        placeholder="e.g. Artificial Intelligence, Data Platform"
                        required
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Functional Description</label>
                      <input
                        type="text"
                        value={newDeptDesc}
                        onChange={(e) => setNewDeptDesc(e.target.value)}
                        placeholder="e.g. Core machine learning and NLP engineering"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={!newDeptName.trim()}
                      className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs disabled:opacity-50 transition"
                    >
                      Add Department
                    </button>
                  </div>
                </form>

                {/* Departments Directory */}
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Configured Departments ({departments.length})</h3>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {departments.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No custom departments created yet.</div>
                    ) : (
                      departments.map((dept) => (
                        <div key={dept.id || dept.name} className="px-6 py-4 flex items-center justify-between text-xs hover:bg-slate-50/60">
                          <div>
                            <div className="font-bold text-slate-900">{dept.name}</div>
                            <div className="text-slate-500 mt-0.5">{dept.description || 'General organizational division'}</div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                            Active
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: AUDIT & COMPLIANCE */}
            {activeTab === 'COMPLIANCE' && (
              <div className="space-y-6">
                {/* Statutory Retention Policy Card */}
                <div className="bg-gradient-to-br from-indigo-50/50 via-white to-slate-50 p-6 rounded-3xl border border-indigo-200 shadow-xs">
                  <div className="flex items-center gap-2 mb-2 text-indigo-950 font-bold text-sm">
                    <ShieldAlert className="w-5 h-5 text-indigo-700" />
                    Statutory Data Retention & Compliance Rules (EEOC & GDPR)
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    In compliance with international data privacy laws, all applicant and interview evaluation records are subject to strict retention policies.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Resume Retention</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">12 Months</div>
                      <div className="text-[10px] text-slate-500">Auto-anonymized after 365 days</div>
                    </div>
                    <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Interview Scorecards</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">24 Months</div>
                      <div className="text-[10px] text-slate-500">Statutory EEOC audit retention</div>
                    </div>
                    <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Employee Records</div>
                      <div className="font-extrabold text-slate-900 mt-0.5">7 Years</div>
                      <div className="text-[10px] text-slate-500">Tax & statutory labor requirement</div>
                    </div>
                  </div>
                </div>

                {/* Immutable System Audit Trail */}
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">System Activity & Access Audit Trail</h3>
                      <p className="text-xs text-slate-500">Immutable ledger of sensitive HR operations, score overrides, and status mutations</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 text-slate-700">
                      {auditLogs.length} Records Logged
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Action Event</th>
                          <th className="px-6 py-3.5">Actor / User</th>
                          <th className="px-6 py-3.5">Target Entity</th>
                          <th className="px-6 py-3.5 text-right">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {auditLogs.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                              No security audit entries recorded yet.
                            </td>
                          </tr>
                        ) : (
                          auditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50/60">
                              <td className="px-6 py-3.5 font-bold text-slate-900">
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                                  {log.action}
                                </span>
                              </td>
                              <td className="px-6 py-3.5 font-medium">
                                {log.user ? `${log.user.firstName} ${log.user.lastName} (${log.user.role})` : 'System Service'}
                              </td>
                              <td className="px-6 py-3.5 text-slate-600">
                                {log.entityType} ({log.entityId?.slice(0, 8)}...)
                              </td>
                              <td className="px-6 py-3.5 text-right text-slate-400 font-mono text-[11px]">
                                {new Date(log.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
