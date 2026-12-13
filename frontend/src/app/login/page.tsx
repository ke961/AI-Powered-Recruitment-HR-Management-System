'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { DEMO_CREDENTIALS, DemoRoleKey } from '@/constants/demo-credentials';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import {
  Sparkles,
  LogIn,
  UserPlus,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Award,
  KanbanSquare,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();
  const { login, demoLogin } = useAuth();
  const [tab, setTab] = useState<'LOGIN' | 'REGISTER' | 'FORGOT'>('LOGIN');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<'CANDIDATE' | 'RECRUITER'>('CANDIDATE');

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
      const loggedInUser = await login(loginEmail, loginPassword);
      if (loggedInUser.role === 'CANDIDATE') {
        router.push(loggedInUser.employeeRecord ? '/candidate/dashboard' : '/candidate/applications');
      } else {
        router.push('/dashboard');
      }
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
      router.push(regRole === 'CANDIDATE' ? '/candidate/applications' : '/dashboard');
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
    <div className="relative flex-1 bg-[#07090e] bg-grid-slate overflow-hidden flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-brand-600/20 blur-3xl animate-float-slow"
      />
      <div className="relative z-10 max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch animate-spring-in">
        {/* Left Editorial Brand & Trust Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-b from-[#11172a] to-[#0a0f1d] text-white rounded-3xl p-8 flex-col justify-between shadow-2xl shadow-brand-950/40 border border-brand-500/30 relative overflow-hidden">
          <div className="pointer-events-none absolute -bottom-16 -right-16 w-48 h-48 rounded-full bg-fuchsia-600/20 blur-2xl animate-pulse" />
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/35 text-xs font-semibold text-brand-300">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              Enterprise Talent OS
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight leading-snug text-white">
                Unified Hiring Intelligence &amp; Workforce Operations.
              </h1>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                Streamline requisitions, evaluate candidates with transparent AI evidence, and onboard hires cleanly into your organization.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-800/80 text-xs">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Human-in-the-Loop Ethical AI</div>
                  <div className="text-slate-400 mt-0.5">Advised skill gap breakdowns with mandatory recruiter review and override logs.</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <KanbanSquare className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Role-Based Access Control</div>
                  <div className="text-slate-400 mt-0.5">Dedicated experiences for Admins, Recruiters, Hiring Managers, and Candidates.</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Award className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">1-Click Offer-to-Employee Conversion</div>
                  <div className="text-slate-400 mt-0.5">Accepted offers automatically provision employee records and onboarding tasks.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-slate-500 pt-6 border-t border-slate-800/80">
            Secured with JWT authentication • Password &amp; GDPR compliant
          </div>
        </div>

        {/* Right Auth & Sandbox Panel */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div className="lg:hidden text-center">
            <h2 className="text-2xl font-bold text-white">
              {tab === 'LOGIN'
                ? 'Sign in to HireFlow AI'
                : tab === 'REGISTER'
                ? 'Create your HireFlow account'
                : 'Reset Your Password'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Enterprise Recruitment &amp; HR Management Platform</p>
          </div>

          {/* Auth Card */}
          <div className="bg-[#0d121f]/95 backdrop-blur-xl rounded-3xl p-7 border border-slate-800/90 shadow-2xl shadow-black/60">
            <div className="hidden lg:block mb-5">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {tab === 'LOGIN'
                  ? 'Welcome back'
                  : tab === 'REGISTER'
                  ? 'Create an account'
                  : 'Reset your password'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {tab === 'LOGIN'
                  ? 'Enter your credentials or select a seeded workspace profile below.'
                  : tab === 'REGISTER'
                  ? 'Join as a candidate or set up a recruiter profile.'
                  : 'Recover access to your HireFlow workspace.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl mb-6 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setTab('LOGIN');
                  setError(null);
                  setForgotSuccess(false);
                }}
                className={`py-2 rounded-lg transition btn-press ${
                  tab === 'LOGIN' ? 'bg-brand-600 text-white shadow-glow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('REGISTER');
                  setError(null);
                  setForgotSuccess(false);
                }}
                className={`py-2 rounded-lg transition btn-press ${
                  tab === 'REGISTER' ? 'bg-brand-600 text-white shadow-glow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('FORGOT');
                  setError(null);
                }}
                className={`py-2 rounded-lg transition btn-press ${
                  tab === 'FORGOT' ? 'bg-brand-600 text-white shadow-glow font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Reset
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs flex items-center gap-2 font-medium animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {tab === 'LOGIN' && (
              <form onSubmit={handleLogin} className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@hireflow.ai"
                    required
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-300">Password</label>
                    <button
                      type="button"
                      onClick={() => setTab('FORGOT')}
                      className="text-[11px] text-brand-400 hover:text-brand-300 hover:underline font-semibold"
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
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl btn-shimmer font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            {tab === 'REGISTER' && (
              <form onSubmit={handleRegister} className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">First Name</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jane"
                      required
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Last Name</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Doe"
                      required
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="jane.doe@example.com"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Account Role</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as any)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 transition"
                  >
                    <option value="CANDIDATE">Candidate / Job Seeker</option>
                    <option value="RECRUITER">Talent Recruiter</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl btn-shimmer font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  {isSubmitting ? 'Creating account...' : 'Create Account'}
                </button>
              </form>
            )}

            {tab === 'FORGOT' && (
              <div className="space-y-4 animate-fade-in">
                {forgotSuccess ? (
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Reset instructions dispatched
                    </div>
                    <p className="leading-relaxed">
                      If an account exists for <strong>{forgotEmail}</strong>, a verification token has been generated.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('LOGIN');
                        setForgotSuccess(false);
                      }}
                      className="mt-2 text-brand-400 font-bold hover:underline block"
                    >
                      &larr; Back to Sign In
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Enter your registered email address and we will dispatch a secure password reset token.
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Registered Email</label>
                      <input
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="alex.chen@hireflow.ai"
                        required
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-950/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 font-medium text-slate-100 placeholder:text-slate-500 transition"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || !forgotEmail.trim()}
                      className="w-full py-2.5 px-4 rounded-xl btn-shimmer font-semibold text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 btn-press"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                      {isSubmitting ? 'Dispatching...' : 'Send Password Reset Link'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Compact Workspace Sandbox Switcher */}
            <div className="mt-6 pt-5 border-t border-slate-800/80">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Instant Role Access (Seeded Environment)
              </div>
              <div className="grid grid-cols-2 gap-2 animate-stagger">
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
                          const switchedUser = await demoLogin(role as DemoRoleKey);
                          router.push(
                            role === 'CANDIDATE'
                              ? switchedUser?.employeeRecord
                                ? '/candidate/dashboard'
                                : '/candidate/applications'
                              : '/dashboard',
                          );
                        } catch {
                          // handled by toast
                        } finally {
                          setDemoBusyRole(null);
                        }
                      }}
                      className="text-left px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-brand-500/60 hover:bg-brand-500/10 text-xs text-slate-200 transition flex items-center justify-between btn-press disabled:opacity-60"
                    >
                      <span className="font-semibold text-slate-100 flex items-center gap-1.5 truncate">
                        {isBusy && <Loader2 className="w-3 h-3 animate-spin text-brand-400" />}
                        {creds.label.split(' ')[0]}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{role}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
