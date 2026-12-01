'use client';

import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';

interface DepartmentsTabProps {
  departments: any[];
  onRefreshDepartments: (list: any[]) => void;
}

export function DepartmentsTab({ departments, onRefreshDepartments }: DepartmentsTabProps) {
  const toast = useToast();
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  const [creatingDept, setCreatingDept] = useState(false);

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    setCreatingDept(true);
    try {
      await api.createDepartment({ name: newDeptName.trim(), description: newDeptDesc });
      toast.success('Department added', `${newDeptName.trim()} is now active.`);
      setNewDeptName('');
      setNewDeptDesc('');
      const updated = await api.getDepartments();
      onRefreshDepartments(updated || []);
    } catch (e: any) {
      toast.error('Failed to add department', e.message);
    } finally {
      setCreatingDept(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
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
            disabled={!newDeptName.trim() || creatingDept}
            className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-xs disabled:opacity-50 inline-flex items-center gap-1.5 transition btn-press"
          >
            {creatingDept && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Add Department
          </button>
        </div>
      </form>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Configured Departments ({departments.length})</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {departments.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No custom departments created yet.</div>
          ) : (
            departments.map((dept) => (
              <div key={dept.id || dept.name} className="px-6 py-4 flex items-center justify-between text-xs hover:bg-slate-50/60 transition">
                <div>
                  <div className="font-bold text-slate-900">{dept.name}</div>
                  <div className="text-slate-500 mt-0.5">{dept.description || 'General organizational division'}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Active</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
