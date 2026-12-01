'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import {
  LayoutDashboard,
  KanbanSquare,
  Briefcase,
  Calendar,
  Gift,
  Users,
  CheckSquare,
  CalendarOff,
  Clock,
  FileSpreadsheet,
  Settings,
  Bell,
  UserCheck,
} from 'lucide-react';

const recruitmentNavItems = [
  { href: '/dashboard', label: 'HR Intelligence', icon: LayoutDashboard },
  { href: '/pipeline', label: 'Kanban Pipeline', icon: KanbanSquare },
  { href: '/dashboard/jobs', label: 'Job Requisitions', icon: Briefcase },
  { href: '/dashboard/interviews', label: 'Interviews & Scorecards', icon: Calendar },
  { href: '/dashboard/offers', label: 'Offers & Hiring', icon: Gift },
];

const peopleOpsNavItems = [
  { href: '/dashboard/employees', label: 'Employee Directory', icon: Users },
  { href: '/dashboard/onboarding', label: 'Onboarding Tasks', icon: CheckSquare },
  { href: '/dashboard/leaves', label: 'Leave Approvals', icon: CalendarOff },
  { href: '/dashboard/attendance', label: 'Daily Attendance', icon: Clock },
  { href: '/dashboard/reports', label: 'Analytics & Reports', icon: FileSpreadsheet },
];

const workspaceNavItems = [
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings', label: 'Organization Settings', icon: Settings },
  { href: '/dashboard/profile', label: 'Account & Security', icon: UserCheck },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const allItems = [...recruitmentNavItems, ...peopleOpsNavItems, ...workspaceNavItems];

  const renderLink = (item: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 btn-press ${
          isActive
            ? 'bg-brand-500/15 text-brand-200 border border-brand-500/40 shadow-[0_0_20px_-6px_rgba(139,92,246,0.5)]'
            : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
        }`}
      >
        <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-brand-400' : 'text-slate-500'}`} />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile / Tablet Compact Horizontal Pill Bar */}
      <div className="md:hidden bg-[#0a0e18] border-b border-slate-800 px-4 py-2.5 sticky top-16 z-30">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {allItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition btn-press ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-glow'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#090d17]/95 backdrop-blur-xl border-r border-slate-800/80 p-4 flex-col justify-between sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto flex-shrink-0">
        <div className="space-y-5">
          <div className="flex flex-col gap-1">
            <div className="px-3 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Talent Acquisition
            </div>
            {recruitmentNavItems.map(renderLink)}
          </div>

          <div className="flex flex-col gap-1">
            <div className="px-3 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              People Operations
            </div>
            {peopleOpsNavItems.map(renderLink)}
          </div>

          <div className="flex flex-col gap-1">
            <div className="px-3 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Administration
            </div>
            {workspaceNavItems.map(renderLink)}
          </div>
        </div>

        {user && (
          <div className="pt-4 mt-4 border-t border-slate-800/80">
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-sm shadow-brand-500/30">
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-100 truncate">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-[10px] text-slate-400 font-medium capitalize truncate">
                  {user.role.toLowerCase().replace('_', ' ')} Workspace
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
