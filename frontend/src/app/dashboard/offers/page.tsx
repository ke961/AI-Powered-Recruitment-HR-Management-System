'use client';

import React, { useState, useEffect } from 'react';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { TableSkeleton } from '@/components/ui/skeleton';
import { CreateOfferModal } from '@/components/offers/create-offer-modal';
import { useToast } from '@/context/toast-context';
import { api } from '@/lib/api';
import { Gift, Plus, CheckCircle2, Send } from 'lucide-react';

export default function OffersPage() {
  const toast = useToast();
  const [offers, setOffers] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadData(true);
  }, []);

  const loadData = async (showSkeleton = false) => {
    if (showSkeleton) setLoading(true);
    try {
      const [offerList, appList] = await Promise.all([api.getOffers(), api.getAllApplications()]);
      setOffers(offerList || []);
      setApplications(appList || []);
    } catch (e: any) {
      toast.error('Failed to load offers', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (offerId: string, status: string) => {
    const prev = offers;
    setOffers((list) => list.map((o) => (o.id === offerId ? { ...o, status } : o)));
    try {
      await api.updateOfferStatus(offerId, status);
      toast.success(
        status === 'APPROVED' ? 'Offer approved' : 'Offer sent to candidate',
        `Offer status updated to ${status}.`,
      );
      loadData(false);
    } catch (e: any) {
      setOffers(prev);
      toast.error('Offer update failed', e.message);
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row bg-[#07090e] min-h-[calc(100vh-4rem)]">
      <DashboardSidebar />

      <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Offer &amp; Hiring Management</h1>
            <p className="text-xs text-slate-400 mt-1">
              Generate formal job offers, handle approvals, and convert candidates into employees.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-shimmer font-semibold text-xs btn-press"
          >
            <Plus className="w-4 h-4" />
            Generate New Offer
          </button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : offers.length === 0 ? (
          <div className="text-center py-20 bg-[#0d121f] rounded-3xl border border-slate-800 animate-spring-in">
            <Gift className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <div className="text-base font-bold text-white">No job offers generated yet</div>
            <p className="text-xs text-slate-400 mt-1">
              Select a finalist candidate to prepare and send an official offer letter.
            </p>
          </div>
        ) : (
          <div className="bg-[#0d121f]/95 rounded-3xl border border-slate-800/90 overflow-hidden shadow-xs animate-slide-up">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/70 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Candidate &amp; Role</th>
                    <th className="px-6 py-3.5">Compensation</th>
                    <th className="px-6 py-3.5">Joining Date</th>
                    <th className="px-6 py-3.5">Offer Expiry</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Workflow Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {offers.map((offer) => (
                    <tr key={offer.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-6 py-4">
                        <div className="font-bold text-white">
                          {offer.application?.candidate?.user?.firstName}{' '}
                          {offer.application?.candidate?.user?.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400">{offer.application?.job?.title}</div>
                      </td>
                      <td className="px-6 py-4 tabular-nums">
                        <div className="font-bold text-white">${offer.baseSalary?.toLocaleString()} / yr</div>
                        <div className="text-[11px] text-slate-400">
                          Bonus: ${offer.bonus?.toLocaleString() || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-300 tabular-nums">
                        {new Date(offer.joiningDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-slate-400 tabular-nums">
                        {new Date(offer.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            offer.status === 'ACCEPTED'
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : offer.status === 'SENT'
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                              : offer.status === 'APPROVED'
                              ? 'bg-sky-500/15 text-sky-300 border-sky-500/35'
                              : offer.status === 'DECLINED'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}
                        >
                          {offer.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {offer.status === 'DRAFT' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(offer.id, 'APPROVED')}
                              className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/35 hover:bg-sky-500/25 font-semibold transition btn-press"
                            >
                              Approve
                            </button>
                          )}
                          {(offer.status === 'APPROVED' || offer.status === 'DRAFT') && (
                            <button
                              type="button"
                              onClick={() => handleUpdateStatus(offer.id, 'SENT')}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg btn-shimmer font-semibold btn-press"
                            >
                              <Send className="w-3 h-3" />
                              Send to Candidate
                            </button>
                          )}
                          {offer.status === 'ACCEPTED' && (
                            <span className="text-emerald-400 font-bold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Converted to Employee
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <CreateOfferModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          applications={applications}
          onCreated={() => loadData(false)}
        />
      </main>
    </div>
  );
}
