'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetDispatches, Dispatch } from '../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';
import DispatchReceiptModal from '../../../components/dispatch/DispatchReceiptModal';

const TABS = ['All', 'Pending', 'Partial', 'Paid', 'Overdue'] as const;

export default function DispatchesListPage() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('All');
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<Dispatch | null>(null);

  const { data: dispatches = [], isLoading } = useGetDispatches({
    status: activeTab === 'All' ? undefined : activeTab,
    search: search || undefined,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Dispatches Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track outbound dress deliveries, client dues, and payment statuses.
          </p>
        </div>

        <Link
          href="/warehouse/dispatches/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all self-start sm:self-auto"
        >
          <span>📦</span> Create New Dispatch
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="w-full md:w-64">
          <input
            type="text"
            placeholder="Search dispatch # or client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Dispatches Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Dispatch #</th>
                <th className="py-3.5 px-4">Client / Boutique</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-center">Items (Sets)</th>
                <th className="py-3.5 px-4 text-right">Invoice Total</th>
                <th className="py-3.5 px-4 text-right">Outstanding</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Loading dispatches...
                  </td>
                </tr>
              ) : dispatches.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No dispatches found in this tab.
                  </td>
                </tr>
              ) : (
                dispatches.map((d) => {
                  const totalSets = (d.items || []).reduce(
                    (acc, curr) => acc + (curr.quantitySets || 0),
                    0
                  );
                  return (
                    <tr key={d._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/warehouse/dispatches/${d._id}`}
                          className="font-mono text-indigo-400 font-bold hover:underline"
                        >
                          {d.dispatchNumber}
                        </Link>
                        <span className="block text-[10px] text-slate-500">{d.paymentType}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-white block">
                          {d.client?.shopName || d.client?.name}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {d.client?.city} {d.client?.phone ? `• ${d.client.phone}` : ''}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                        {formatDate(d.dispatchDate)}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-200">
                        {totalSets} sets
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                        {formatCurrencyINR(d.totalAmount)}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        {d.amountOutstanding > 0 ? (
                          <span className="text-rose-400">
                            {formatCurrencyINR(d.amountOutstanding)}
                          </span>
                        ) : (
                          <span className="text-emerald-400">Settled (₹0)</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                            d.status === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : d.status === 'Overdue'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse'
                              : d.status === 'Partial'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedReceipt(d)}
                            className="px-2.5 py-1 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
                            title="Print / View Slip"
                          >
                            🧾 Slip
                          </button>
                          <Link
                            href={`/warehouse/dispatches/${d._id}`}
                            className="px-2.5 py-1 text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-600 rounded-lg border border-indigo-800/40 transition-colors"
                          >
                            View →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Modal */}
      <DispatchReceiptModal
        dispatch={selectedReceipt}
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />
    </div>
  );
}
