'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { DEMO_CREDENTIALS, DemoRoleKey } from '@/constants/demo-credentials';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import {
  Sparkles,
  Briefcase,
  LayoutDashboard,
  UserCheck,
  Bell,
  LogOut,
  LogIn,
  ChevronDown,
  KanbanSquare,
  Menu,
  X,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { user, logout, demoLogin } = useAuth();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [hasHiredDashboard, setHasHiredDashboard] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState<string | null>(null);

  const demoMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      api.getNotifications()
        .then((data) => setNotifications(data || []))
        .catch(() => {});

      if (user.role === 'CANDIDATE') {
        if (user.employeeRecord) {
          setHasHiredDashboard(true);
        } else {
          api.getEmployeeMe()
            .then((emp) => setHasHiredDashboard(!!emp))
            .catch(() => setHasHiredDashboard(false));
        }
      } else {
        setHasHiredDashboard(false);
      }
    } else {
      setNotifications([]);
      setHasHiredDashboard(false);
    }
  }, [user, pathname]);

  useEffect(() => {
    setShowNotifications(false);
    setShowDemoMenu(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target as Node)) {
        setShowDemoMenu(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDemoMenu(false);
        setShowNotifications(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleQuickDemoSwitch = async (roleKey: DemoRoleKey) => {
    setSwitchingRole(roleKey);
    try {
      const switchedUser = await demoLogin(roleKey);
      setShowDemoMenu(false);
      router.push(
        roleKey === 'CANDIDATE'
          ? switchedUser?.employeeRecord
            ? '/candidate/dashboard'
            : '/candidate/applications'
          : '/dashboard',
      );
    } catch {
      // toast handled in AuthProvider
    } finally {
      setSwitchingRole(null);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const profileHref =
    user?.role === 'CANDIDATE'
      ? hasHiredDashboard
        ? '/candidate/dashboard'
        : '/candidate/applications'
      : '/dashboard/profile';
  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : '';

  const navLinks = [
    {
      href: '/jobs',
      label: 'Careers',
      icon: Briefcase,
      active: pathname.startsWith('/jobs') && !pathname.includes('manage'),
      show: true,
    },
    {
      href: '/dashboard',
      label: 'HR Intelligence',
      icon: LayoutDashboard,
      active: pathname.startsWith('/dashboard'),
      show: !!user?.role && user.role !== 'CANDIDATE',
    },
    {
      href: '/pipeline',
      label: 'Kanban Pipeline',
      icon: KanbanSquare,
      active: pathname.startsWith('/pipeline'),
      show: !!user?.role && user.role !== 'CANDIDATE',
    },
    {
      href: '/candidate/dashboard',
      label: 'My Dashboard',
      icon: LayoutDashboard,
      active: pathname.startsWith('/candidate/dashboard'),
      show: user?.role === 'CANDIDATE' && hasHiredDashboard,
    },
    {
      href: '/candidate/applications',
      label: 'My Applications',
      icon: UserCheck,
      active: pathname.startsWith('/candidate/applications'),
      show: user?.role === 'CANDIDATE',
    },
  ].filter((link) => link.show);

  return (
    <header className="sticky top-0 z-40 bg-[#090d17]/85 backdrop-blur-xl border-b border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition btn-press"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-fuchsia-600 flex items-center justify-center text-white shadow-md shadow-brand-500/30 group-hover:scale-105 group-hover:shadow-brand-500/50 transition-all duration-200">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex items-center">
                <span className="text-lg font-bold tracking-tight text-white">
                  HireFlow<span className="text-brand-400">.ai</span>
                </span>
                <span className="hidden sm:inline-block ml-2 px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-brand-500/10 text-brand-300 rounded-md border border-brand-500/30">
                  Enterprise
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 btn-press ${
                    link.active
                      ? 'bg-brand-500/15 text-brand-200 border border-brand-500/40 shadow-[0_0_18px_-5px_rgba(139,92,246,0.45)]'
                      : 'text-slate-400 border border-transparent hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${link.active ? 'text-brand-400' : ''}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* Role Sandbox Switcher */}
            <div className="relative" ref={demoMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShowDemoMenu((prev) => !prev);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-brand-500/40 transition btn-press"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                <span className="hidden sm:inline">Role Switcher</span>
                <span className="sm:hidden">Roles</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    showDemoMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showDemoMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-[#0e1422] rounded-2xl shadow-2xl shadow-black/70 border border-slate-800 py-1.5 z-50 animate-slide-down">
                  <div className="px-3.5 py-2 border-b border-slate-800">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Workspace Role Preview
                    </div>
                  </div>
                  <div className="py-1">
                    {Object.entries(DEMO_CREDENTIALS).map(([roleKey, creds]) => {
                      const isBusy = switchingRole === roleKey;
                      const isCurrent = user?.email === creds.email;
                      return (
                        <button
                          key={roleKey}
                          type="button"
                          disabled={!!switchingRole}
                          onClick={() => handleQuickDemoSwitch(roleKey as DemoRoleKey)}
                          className={`w-full text-left px-3.5 py-2 text-xs hover:bg-slate-800/70 flex items-center justify-between transition ${
                            isCurrent ? 'bg-brand-500/15 text-brand-300 font-semibold' : 'text-slate-300'
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate pr-2">
                            {isBusy && <Loader2 className="w-3 h-3 animate-spin text-brand-400" />}
                            <span className="truncate">{creds.label}</span>
                          </span>
                          <span
                            className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                              isCurrent ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' : 'text-slate-400 bg-slate-900 border border-slate-800'
                            }`}
                          >
                            {isCurrent ? 'ACTIVE' : roleKey}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            {user && (
              <div className="relative" ref={notifMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((prev) => !prev);
                    setShowDemoMenu(false);
                  }}
                  className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition btn-press"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-fuchsia-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#090d17] tabular-nums animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-[#0e1422] rounded-2xl shadow-2xl shadow-black/70 border border-slate-800 py-2 z-50 animate-slide-down">
                    <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-white">Notifications ({unreadCount} unread)</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.markAllNotificationsRead();
                          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                          toast.success('All caught up', 'All notifications marked as read.');
                        }}
                        className="text-[11px] font-semibold text-brand-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/80">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">No notifications yet.</div>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 text-xs transition ${n.isRead ? 'opacity-65' : 'bg-brand-500/10'}`}
                          >
                            <div className="font-semibold text-slate-100">{n.title}</div>
                            <div className="text-slate-400 mt-0.5 line-clamp-2">{n.message}</div>
                            <div className="text-[10px] text-slate-500 mt-1">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {user.role !== 'CANDIDATE' && (
                      <div className="px-4 pt-2 border-t border-slate-800 text-center">
                        <Link
                          href="/dashboard/notifications"
                          className="text-[11px] font-semibold text-brand-400 hover:underline"
                        >
                          Open Notification Center &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Account Pill */}
            {user ? (
              <div className="flex items-center gap-2 pl-2.5 border-l border-slate-800">
                <Link href={profileHref} className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-brand-500/30 group-hover:scale-105 transition">
                    {initials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-brand-300 transition leading-tight">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-[10px] text-slate-400 capitalize">
                      {user.role.toLowerCase().replace('_', ' ')}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition btn-press"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl btn-shimmer btn-press"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#090d17] px-4 py-3 space-y-1 animate-slide-down shadow-2xl">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  link.active
                    ? 'bg-brand-500/15 text-brand-200 border border-brand-500/30 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
          {user && (
            <Link
              href={profileHref}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              <UserCheck className="w-4 h-4" />
              Account ({user.firstName})
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
