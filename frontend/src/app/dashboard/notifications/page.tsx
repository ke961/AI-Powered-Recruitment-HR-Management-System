'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { ListSkeleton } from '@/components/ui/skeleton';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import {
  Bell,
  Calendar,
  Gift,
  Mail,
  Clock,
  CheckCheck,
} from 'lucide-react';

export default function NotificationsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'INTERVIEWS' | 'OFFERS'>('ALL');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications();
      setNotifications(data || []);
    } catch (e: any) {
      toast.error('Failed to load notifications', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
    try {
      await api.markNotificationRead(id);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await api.markAllNotificationsRead();
      toast.success('All caught up', 'Every notification marked as read.');
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.isRead;
    if (filter === 'INTERVIEWS') return n.type?.includes('INTERVIEW') || n.title?.toLowerCase().includes('interview');
    if (filter === 'OFFERS') return n.type?.includes('OFFER') || n.title?.toLowerCase().includes('offer');
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Notification &amp; Communications Center</h1>
            <p className="text-xs text-slate-400 mt-1">
              Real-time candidate alerts, interview reminders, and offer status updates.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500/15 hover:bg-brand-500/25 text-brand-300 font-semibold text-xs border border-brand-500/35 transition shadow-xs btn-press"
            >
              <CheckCheck className="w-4 h-4 text-brand-400" />
              Mark All as Read ({unreadCount})
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {(['ALL', 'UNREAD', 'INTERVIEWS', 'OFFERS'] as const).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setFilter(tabKey)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition tabular-nums btn-press ${
                filter === tabKey
                  ? 'bg-brand-600 text-white shadow-glow'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {tabKey} {tabKey === 'UNREAD' && unreadCount > 0 ? `(${unreadCount})` : ''}
            </button>
          ))}
        </div>

        {loading ? (
          <ListSkeleton count={4} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No notifications found</div>
            <p className="text-xs text-slate-400 mt-1">
              You are all caught up on candidate actions, interview schedules, and offer letters.
            </p>
          </div>
        ) : (
          <div className="space-y-3 animate-stagger">
            {filtered.map((item) => {
              const isInterview = item.type?.includes('INTERVIEW') || item.title?.toLowerCase().includes('interview');
              const isOffer = item.type?.includes('OFFER') || item.title?.toLowerCase().includes('offer');

              const icon = isInterview ? (
                <Calendar className="w-4 h-4 text-fuchsia-400" />
              ) : isOffer ? (
                <Gift className="w-4 h-4 text-amber-400" />
              ) : (
                <Mail className="w-4 h-4 text-brand-400" />
              );

              return (
                <div
                  key={item.id}
                  className={`bg-[#0d121f]/95 rounded-2xl p-5 border transition-all duration-200 flex items-start justify-between gap-4 card-hover ${
                    item.isRead ? 'border-slate-800/80 opacity-75' : 'border-brand-500/40 bg-brand-500/10 shadow-glow'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">{item.title}</h4>
                        {!item.isRead && (
                          <span className="w-2 h-2 rounded-full bg-brand-400 animate-ping" />
                        )}
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-900 border border-slate-800 text-slate-300 uppercase">
                          {item.type || 'SYSTEM'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.message}</p>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-2 tabular-nums">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                        <span>• Status: Delivered (In-App + Email)</span>
                      </div>
                    </div>
                  </div>

                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item.id)}
                      className="text-xs font-semibold text-brand-400 hover:text-brand-300 whitespace-nowrap p-1 hover:underline btn-press"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
