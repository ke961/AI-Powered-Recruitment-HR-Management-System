'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, DEMO_CREDENTIALS } from '@/context/auth-context';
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
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const { user, logout, demoLogin } = useAuth();

  const [notifications, setNotifications] = useState<any[]>([]);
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
    } else {
      setNotifications([]);
    }
  }, [user]);

  // Close menus automatically when route changes
  useEffect(() => {
    setShowNotifications(false);
    setShowDemoMenu(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Click-outside & Escape handler for dropdown menus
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

  const handleQuickDemoSwitch = async (roleKey: keyof typeof DEMO_CREDENTIALS) => {
    setSwitchingRole(roleKey);
    try {
      await demoLogin(roleKey);
      setShowDemoMenu(false);
      if (roleKey === 'CANDIDATE') {
        router.push('/candidate/applications');
      } else {
        router.push('/dashboard');
      }
    } catch {
      // toast handled in AuthProvider
    } finally {
      setSwitchingRole(null);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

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
      label: 'HR Dashboard',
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
      href: '/candidate/applications',
      label: 'My Applications',
      icon: UserCheck,
      active: pathname.startsWith('/candidate'),
      show: user?.role === 'CANDIDATE',
    },
  ].filter((link) => link.show);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/90 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition btn-press"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  HireFlow<span className="text-brand-600">.ai</span>
                </span>
                <span className="hidden sm:inline-block ml-2 px-1.5 py-0.5 text-[10px] font-semibold bg-brand-50 text-brand-700 rounded border border-brand-200">
                  HR ATS
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 btn-press ${
                    link.active
                      ? 'bg-brand-50 text-brand-700 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Menu */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Demo Role Switcher */}
            <div className="relative" ref={demoMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setShowDemoMenu((prev) => !prev);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition shadow-xs btn-press"
              >
                <span>Demo Accounts</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-amber-700 transition-transform duration-200 ${
                    showDemoMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showDemoMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 animate-slide-down">
                  <div className="px-3.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Quick Role Sign-In
                  </div>
                  {Object.entries(DEMO_CREDENTIALS).map(([roleKey, creds]) => {
                    const isBusy = switchingRole === roleKey;
                    const isCurrent = user?.email === creds.email;
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        disabled={!!switchingRole}
                        onClick={() => handleQuickDemoSwitch(roleKey as keyof typeof DEMO_CREDENTIALS)}
                        className={`w-full text-left px-3.5 py-2 text-xs hover:bg-slate-50 flex items-center justify-between transition ${
                          isCurrent ? 'bg-brand-50/70 text-brand-700' : 'text-slate-700'
                        }`}
                      >
                        <span className="font-semibold flex items-center gap-1.5">
                          {isBusy && <Loader2 className="w-3 h-3 animate-spin text-brand-600" />}
                          {creds.label}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {isCurrent ? 'Active' : roleKey}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notifications Button */}
            {user && (
              <div className="relative" ref={notifMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((prev) => !prev);
                    setShowDemoMenu(false);
                  }}
                  className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition btn-press"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-slide-down">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Notifications ({unreadCount} new)</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.markAllNotificationsRead();
                          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                          toast.success('All caught up', 'All notifications marked as read.');
                        }}
                        className="text-[11px] font-semibold text-brand-600 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">No notifications yet.</div>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <div
                            key={n.id}
                            className={`p-3 text-xs transition ${n.isRead ? 'opacity-70' : 'bg-brand-50/40'}`}
                          >
                            <div className="font-semibold text-slate-800">{n.title}</div>
                            <div className="text-slate-600 mt-0.5 line-clamp-2">{n.message}</div>
                            <div className="text-[10px] text-slate-400 mt-1">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {user.role !== 'CANDIDATE' && (
                      <div className="px-4 pt-2 border-t border-slate-100 text-center">
                        <Link
                          href="/dashboard/notifications"
                          className="text-[11px] font-semibold text-brand-600 hover:underline"
                        >
                          View all in Notification Center &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* User Profile or Login */}
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link href="/dashboard/profile" className="hidden sm:block text-right group">
                  <div className="text-xs font-semibold text-slate-800 group-hover:text-brand-600 transition">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-[10px] text-slate-500 capitalize">
                    {user.role.toLowerCase().replace('_', ' ')}
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition btn-press"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-xs transition btn-press"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Smooth Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 animate-slide-down shadow-lg">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  link.active
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
          {user && (
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <UserCheck className="w-4 h-4" />
              My Profile ({user.firstName})
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
