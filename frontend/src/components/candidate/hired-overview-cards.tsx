'use client';

import React from 'react';
import Link from 'next/link';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  Umbrella,
  UserCheck,
} from 'lucide-react';
import { toStringArray } from '@/lib/formatters';

interface HiredOverviewCardsProps {
  employee: any;
  leaveBalance: any;
  todayAttendance: any;
}

export function HiredOverviewCards({
  employee,
  leaveBalance,
  todayAttendance,
}: HiredOverviewCardsProps) {
  const user = employee.user;
  const profile = user?.candidateProfile;
  const hiredApp = employee.hiredApplication;
  const offer = hiredApp?.offer;
  const tasks = employee.onboardingTasks || [];
  const completedTasks = tasks.filter((t: any) => t.isCompleted).length;
  const onboardingPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const remainingLeaves = leaveBalance
    ? Math.max(0, (leaveBalance.annualAllowed || 0) - (leaveBalance.annualUsed || 0)) +
      Math.max(0, (leaveBalance.sickAllowed || 0) - (leaveBalance.sickUsed || 0)) +
      Math.max(0, (leaveBalance.casualAllowed || 0) - (leaveBalance.casualUsed || 0))
    : 30;

  const skills = toStringArray(profile?.skills);
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'HF';

  return (
    <div className="space-y-6">
      {/* Employment Profile & Candidate Details Banner */}
      <div className="bg-gradient-to-br from-brand-500/15 via-[#0d121f] to-emerald-500/10 rounded-3xl p-6 border border-brand-500/35 shadow-glow">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-lg shadow-brand-500/30">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                  HIRED • {employee.employmentStatus}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-900 border border-slate-700 text-slate-200">
                  {employee.employeeCode}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-white mt-1.5">
                {user?.firstName} {user?.lastName}
              </h2>
              <div className="text-xs text-brand-300 font-semibold mt-0.5">
                {employee.designation} • {employee.department}
              </div>
              {profile?.headline && (
                <p className="text-xs text-slate-400 mt-1">{profile.headline}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile?.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/40 text-xs font-semibold text-slate-200 transition btn-press"
              >
                <FileText className="w-3.5 h-3.5 text-brand-400" />
                Saved Resume
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            )}
            <Link
              href="/candidate/applications"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/40 text-xs font-semibold text-slate-200 transition btn-press"
            >
              <Briefcase className="w-3.5 h-3.5 text-fuchsia-400" />
              Application History
            </Link>
          </div>
        </div>

        {/* Saved Candidate & Employment Attributes */}
        <div className="mt-5 pt-5 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{user?.email}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{profile?.phone || 'Not provided'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{profile?.location || hiredApp?.job?.location || 'Remote / HQ'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              Manager:{' '}
              {employee.manager?.user
                ? `${employee.manager.user.firstName} ${employee.manager.user.lastName}`
                : 'Assigned on Day 1'}
            </span>
          </div>
        </div>

        {(skills.length > 0 || offer) && (
          <div className="mt-4 pt-4 border-t border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  Skills on File:
                </span>
                {skills.slice(0, 8).map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-800 text-[11px] text-slate-200 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            {offer?.baseSalary && (
              <div className="text-xs text-emerald-300 font-semibold tabular-nums whitespace-nowrap">
                Accepted Package: ${Number(offer.baseSalary).toLocaleString()} / yr
                {offer.bonus ? ` + $${Number(offer.bonus).toLocaleString()} bonus` : ''}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
        <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 flex items-center justify-between card-hover">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Onboarding</div>
            <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">{onboardingPercent}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              {completedTasks} of {tasks.length} tasks done
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/30 text-brand-400 flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 flex items-center justify-between card-hover">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Leave Balance</div>
            <div className="text-2xl font-extrabold text-white mt-1 tabular-nums">
              {remainingLeaves} <span className="text-sm font-normal text-slate-400">days</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Annual, Sick &amp; Casual</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center">
            <Umbrella className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 flex items-center justify-between card-hover">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Today&apos;s Clock</div>
            <div className="text-xl font-extrabold text-white mt-1">
              {todayAttendance?.checkOut
                ? 'Checked Out'
                : todayAttendance?.checkIn
                ? 'Active Shift'
                : 'Not Clocked In'}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
              {todayAttendance?.status ? `Status: ${todayAttendance.status}` : 'Start day below'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#0d121f]/95 p-5 rounded-2xl border border-slate-800/90 flex items-center justify-between card-hover">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Joining Date</div>
            <div className="text-xl font-extrabold text-white mt-1 tabular-nums">
              {new Date(employee.dateOfJoining).toLocaleDateString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {employee.department}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
