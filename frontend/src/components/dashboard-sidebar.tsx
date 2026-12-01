'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

const mainNavItems = [
  { href: '/dashboard', label: 'HR Analytics', icon: LayoutDashboard },
  { href: '/pipeline', label: 'Kanban Pipeline', icon: KanbanSquare },
  { href: '/dashboard/jobs', label: 'Job Postings', icon: Briefcase },
  { href: '/dashboard/interviews', label: 'Interviews & Scorecards', icon: Calendar },
  { href: '/dashboard/offers', label: 'Offers & Hiring', icon: Gift },
  { href: '/dashboard/employees', label: 'Employee Directory', icon: Users },
  { href: '/dashboard/onboarding', label: 'Onboarding Checklist', icon: CheckSquare },
  { href: '/dashboard/leaves', label: 'Leave Requests', icon: CalendarOff },
  { href: '/dashboard/attendance', label: 'Daily Attendance', icon: Clock },
  { href: '/dashboard/reports', label: 'Recruitment Reports', icon: FileSpreadsheet },
];

const secondaryNavItems = [
  { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { href: '/dashboard/settings', label: 'Company Settings', icon: Settings },
  { href: '/dashboard/profile', label: 'My Account & Security', icon: UserCheck },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const allItems = [...mainNavItems, ...secondaryNavItems];

  return (
    <>
      {/* Mobile / Tablet Compact Horizontal Pill Bar */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2.5 sticky top-16 z-30">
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
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 p-4 flex-col justify-between sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto flex-shrink-0">
        <div className="flex flex-col gap-1">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            HR Management
          </div>
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 btn-press ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-1 pt-4 mt-4 border-t border-slate-100">
          <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Preferences & Security
          </div>
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 btn-press ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </aside>
    </>
  );
}
