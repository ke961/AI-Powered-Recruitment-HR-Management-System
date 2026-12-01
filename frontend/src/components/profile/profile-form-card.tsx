'use client';

import React, { useState } from 'react';
import { Loader2, User as UserIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';
import type { User } from '@/types';

export function ProfileFormCard({ profile }: { profile: User | null }) {
  const toast = useToast();
  const [firstName, setFirstName] = useState(profile?.firstName || '');
  const [lastName, setLastName] = useState(profile?.lastName || '');
  const [email] = useState(profile?.email || '');
  const [phone, setPhone] = useState('+1 (555) 234-5678');
  const [bio, setBio] = useState('Talent acquisition and human resource management specialist.');
  const [department, setDepartment] = useState('People Operations');
  const [savingProfile, setSavingProfile] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.updateProfile({ firstName, lastName, phone, bio, department });
      toast.success('Profile updated', 'Your personal details have been saved.');
    } catch (e: any) {
      toast.error('Update failed', e.message);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="lg:col-span-2 bg-[#0d121f]/95 p-6 rounded-3xl border border-slate-800/90 shadow-xs">
      <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
        <UserIcon className="w-4 h-4 text-brand-400" />
        Personal Information
      </h3>
      <p className="text-xs text-slate-400 mb-6">Update your account details and contact attributes.</p>

      <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-300 block mb-1">First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium text-slate-100"
              required
            />
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium text-slate-100"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Email Address (Read-only)</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-900/60 font-medium text-slate-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="font-bold text-slate-300 block mb-1">Contact Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Department / Organization</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium text-slate-100"
          />
        </div>

        <div>
          <label className="font-bold text-slate-300 block mb-1">Professional Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-950/80 focus:outline-none focus:ring-2 focus:ring-brand-500/30 font-medium text-slate-100"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2 rounded-xl btn-shimmer font-semibold text-xs inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
          >
            {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
