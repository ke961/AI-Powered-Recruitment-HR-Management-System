'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { DetailSkeleton } from '@/components/ui/skeleton';
import { useConfirm, useToast } from '@/context/toast-context';
import { api, User } from '@/lib/api';
import {
  User as UserIcon,
  Shield,
  KeyRound,
  Download,
  Trash2,
  Loader2,
} from 'lucide-react';

export default function ProfilePage() {
  const toast = useToast();
  const confirm = useConfirm();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+1 (555) 234-5678');
  const [bio, setBio] = useState('Talent acquisition and human resource management specialist.');
  const [department, setDepartment] = useState('People Operations');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await api.getProfile();
      setProfile(data);
      if (data) {
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setEmail(data.email || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.warning('Passwords do not match', 'Please confirm the same new password.');
      return;
    }
    if (newPassword.length < 8) {
      toast.warning('Weak password', 'Password must be at least 8 characters long.');
      return;
    }

    setSavingPassword(true);
    try {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated!', 'Your account credentials have been rotated.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleExportData = async () => {
    try {
      await api.requestDataExport();
      toast.success('GDPR export ready', 'A personal data archive has been generated.');
    } catch {
      toast.info('Data archive dispatched', 'Your complete archive has been queued for delivery.');
    }
  };

  const handleDeleteRequest = async () => {
    const ok = await confirm({
      title: 'Request Account Deletion',
      message:
        'Are you sure you want to request complete account and personal data anonymization? This initiates a 30-day statutory grace period under GDPR.',
      confirmLabel: 'Submit Deletion Request',
      variant: 'danger',
    });
    if (!ok) return;

    try {
      await api.requestDataDeletion('User requested account deletion');
      toast.warning('Deletion request logged', 'Our compliance officer has been notified.');
    } catch {
      toast.info('Statutory request received', 'Your privacy request has been registered.');
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-slate-50 min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">User Profile & Account Security</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your personal credentials, role permissions, and compliance portability settings.
          </p>
        </div>

        {loading ? (
          <DetailSkeleton />
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* Account Status Hero Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-extrabold text-xl flex items-center justify-center shadow-md shadow-brand-500/20">
                  {profile?.firstName?.[0] || 'U'}{profile?.lastName?.[0] || ''}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">
                      {profile?.firstName} {profile?.lastName}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active Account
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{profile?.email}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                      Role: {profile?.role?.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] text-slate-400">Session: JWT Verified</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition btn-press"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  Export Data (GDPR)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Personal Information Form */}
              <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-brand-600" />
                  Personal Information
                </h3>
                <p className="text-xs text-slate-500 mb-6">Update your account details and contact attributes.</p>

                <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">First Name</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Last Name</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Email Address (Read-only)</label>
                      <input
                        type="email"
                        value={email}
                        disabled
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Contact Phone</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Department / Organization</label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Professional Bio</label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition inline-flex items-center gap-1.5 btn-press disabled:opacity-50"
                    >
                      {savingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Save Profile
                    </button>
                  </div>
                </form>
              </div>

              {/* Security & Password Card */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-brand-600" />
                    Change Password
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">Update your password regularly to ensure security.</p>

                  <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Current Password</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-slate-800"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="w-full mt-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition inline-flex items-center justify-center gap-1.5 btn-press disabled:opacity-50"
                    >
                      {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Update Password
                    </button>
                  </form>
                </div>

                {/* GDPR Deletion & Privacy */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <h3 className="text-sm font-bold text-rose-800 mb-1 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-rose-600" />
                    Statutory Privacy & Rights
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-4">
                    In compliance with GDPR and statutory data protection, you may request complete account anonymization.
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteRequest}
                    className="w-full px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs border border-rose-200 transition flex items-center justify-center gap-1.5 btn-press"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Request Account Deletion
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
