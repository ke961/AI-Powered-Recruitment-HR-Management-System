'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api';
import { Users, Mail, Building, Search, X, Calendar } from 'lucide-react';

const STATUS_BADGE_MAP: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  ON_LEAVE: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  PROBATION: 'bg-brand-500/15 text-brand-300 border-brand-500/35',
};

function getInitials(firstName?: string, lastName?: string): string {
  const first = firstName?.trim()?.[0] || '';
  const last = lastName?.trim()?.[0] || '';
  return (first + last).toUpperCase() || 'EM';
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    api.getEmployees()
      .then((data) => setEmployees(data || []))
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const departments = useMemo(() => {
    const set = new Set<string>();
    employees.forEach((emp) => {
      if (emp.department) set.add(emp.department);
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const fullName = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''}`.toLowerCase();
      const matchesSearch =
        !query ||
        fullName.includes(query) ||
        (emp.designation || '').toLowerCase().includes(query) ||
        (emp.user?.email || '').toLowerCase().includes(query) ||
        (emp.employeeCode || '').toLowerCase().includes(query);

      const matchesDept = deptFilter === 'ALL' || emp.department === deptFilter;
      const matchesStatus = statusFilter === 'ALL' || emp.employmentStatus === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, deptFilter, statusFilter]);

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Employee Directory</h1>
            <p className="text-xs text-slate-400 mt-1">
              Active workforce directory, organizational departments, and employment status.
            </p>
          </div>
          {!loading && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200 shadow-xs tabular-nums self-start">
              <Users className="w-3.5 h-3.5 text-brand-400" />
              {filteredEmployees.length} of {employees.length} shown
            </div>
          )}
        </div>

        {/* Search and Filters */}
        {!loading && employees.length > 0 && (
          <div className="bg-[#0d121f]/95 p-4 rounded-2xl border border-slate-800/90 shadow-xs mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, designation, email, or code..."
                className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                aria-label="Filter by department"
                className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'ALL' ? 'All Departments' : dept}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
                {(['ALL', 'ACTIVE', 'ON_LEAVE', 'PROBATION'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      statusFilter === status
                        ? 'bg-brand-600 text-white shadow-glow'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {status === 'ALL' ? 'All' : status.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : employees.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No employees registered yet</div>
            <p className="text-xs text-slate-400 mt-1">
              When candidates accept their offers in the ATS pipeline, they automatically appear here.
            </p>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="text-center py-16 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Users className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <div className="text-sm font-bold text-white">No matching employees found</div>
            <p className="text-xs text-slate-400 mt-1">
              Try adjusting your search query, department, or status filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 rounded-xl btn-shimmer text-xs font-semibold btn-press"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-stagger">
            {filteredEmployees.map((emp) => {
              const statusStyle =
                STATUS_BADGE_MAP[emp.employmentStatus] ||
                'bg-slate-800 text-slate-300 border-slate-700';
              const initials = getInitials(emp.user?.firstName, emp.user?.lastName);

              return (
                <div
                  key={emp.id}
                  className="bg-[#0d121f]/95 rounded-3xl p-6 border border-slate-800/90 shadow-xs flex flex-col justify-between card-hover"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-900 border border-slate-800 text-slate-300 tabular-nums">
                        {emp.employeeCode}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusStyle}`}>
                        {(emp.employmentStatus || 'ACTIVE').replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm shadow-brand-500/25">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-white truncate">
                          {emp.user?.firstName} {emp.user?.lastName}
                        </h3>
                        <div className="text-xs text-brand-400 font-semibold truncate">{emp.designation}</div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{emp.department}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">{emp.user?.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    Joined on {new Date(emp.dateOfJoining).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
