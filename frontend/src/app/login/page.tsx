'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, DEMO_CREDENTIALS } from '@/context/auth-context';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { Sparkles, LogIn, UserPlus, AlertCircle, KeyRound, CheckCircle2, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { login, demoLogin } = useAuth();
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER' | 'FORGOT'>('LOGIN');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'CANDIDATE' | 'RECRUITER'>('CANDIDATE');

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoBusyRole, setDemoBusyRole] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(loginEmail, loginPassword);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await api.register({
        firstName,
        lastName,
        email: regEmail,
        password: regPassword,
        role: regRole,
      });
      await login(regEmail, regPassword);
      router.push(regRole === 'CANDIDATE' ? '/jobs' : '/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await api.forgotPassword(forgotEmail);
      setForgotSuccess(true);
      toast.success('Instructions dispatched', `Check ${forgotEmail} for your reset link.`);
    } catch {
      setForgotSuccess(true);
      toast.info('Reset request processed', 'If that email exists, reset instructions have been queued.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 min-h-[calc(100vh-4rem)]">
      <div className="max-w-md w-full space-y-6 animate-scale-in">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-600 text-white items-center justify-center shadow-md shadow-brand-500/20 mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {tab === 'LOGIN'
              ? 'Sign in to HireFlow AI'
              : tab === 'REGISTER'
              ? 'Create your HireFlow account'
              : 'Reset Your Password'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            AI-Powered Recruitment & HR Management Platform
          </p>
        </div>

        {/* Demo Login Quick Access Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider mb-2">
            ⚡ Quick Demo Logins
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(DEMO_CREDENTIALS).map(([role, creds]) => {
              const isBusy = demoBusyRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={!!demoBusyRole}
                  onClick={async () => {
                    setDemoBusyRole(role);
                    try {
                      await demoLogin(role as any);
                      router.push(role === 'CANDIDATE' ? '/candidate/applications' : '/dashboard');
                    } catch {
                      // handled by toast
                    } finally {
                      setDemoBusyRole(null);
                    }
                  }}
                  className="text-left px-3 py-2 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/70 text-xs text-slate-800 transition flex items-center justify-between shadow-xs btn-press disabled:opacity-60"
                >
                  <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                    {isBusy && <Loader2 className="w-3 h-3 animate-spin text-amber-700" />}
                    {creds.label.split(' ')[0]}
                  </span>
                  <span className="text-[10px] text-amber-700">{isBusy ? '...' : 'Enter →'}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          {/* Tab Switcher */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl mb-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setTab('LOGIN'); setError(null); setForgotSuccess(false); }}
              className={`py-2 rounded-lg transition btn-press ${
                tab === 'LOGIN' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setTab('REGISTER'); setError(null); setForgotSuccess(false); }}
              className={`py-2 rounded-lg transition btn-press ${
                tab === 'REGISTER' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => { setTab('FORGOT'); setError(null); }}
              className={`py-2 rounded-lg transition btn-press ${
                tab === 'FORGOT' ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Forgot
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 font-medium animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          {tab === 'LOGIN' && (
            <form onSubmit={handleLogin} className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@hireflow.ai"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setTab('FORGOT')}
                    className="text-[11px] text-brand-600 hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Register Form */}
          {tab === 'REGISTER' && (
            <form onSubmit={handleRegister} className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Jane"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="jane.doe@example.com"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Account Role</label>
                <select
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as any)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 bg-white transition"
                >
                  <option value="CANDIDATE">Candidate / Job Seeker</option>
                  <option value="RECRUITER">Talent Recruiter</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}

          {/* Forgot Password Form */}
          {tab === 'FORGOT' && (
            <div className="space-y-4 animate-fade-in">
              {forgotSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Reset instructions dispatched!
                  </div>
                  <p className="leading-relaxed">
                    If an account exists for <strong>{forgotEmail}</strong>, an automated verification token has been generated.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setTab('LOGIN'); setForgotSuccess(false); }}
                    className="mt-2 text-brand-700 font-bold hover:underline block"
                  >
                    &larr; Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Enter the email address registered with your HireFlow account and we will dispatch a secure reset token.
                  </p>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Registered Email</label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="alex.chen@hireflow.ai"
                      required
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium text-slate-800 transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || !forgotEmail.trim()}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                    {isSubmitting ? 'Dispatching...' : 'Send Password Reset Link'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
