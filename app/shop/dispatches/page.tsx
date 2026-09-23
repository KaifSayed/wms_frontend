'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetDispatches } from '../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

export default function ShopDispatchesPage() {
  const [search, setSearch] = useState('');
  const { data: dispatches = [], isLoading } = useGetDispatches({ search: search || undefined });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Shop Inward Deliveries</h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse goods dispatches received from the central warehouse.
          </p>
        </div>

        <Link
          href="/shop/payments/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all self-start sm:self-auto"
        >
          <span>💰</span> Record Settlement Payment
        </Link>
      </div>

      {/* Search */}
      <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
        <input
          type="text"
          placeholder="Filter by dispatch number, client, or boutique..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Dispatches Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Dispatch #</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Destination Shop</th>
                <th className="py-3 px-4 text-center">Items (Sets)</th>
                <th className="py-3 px-4 text-right">Invoiced Amount</th>
                <th className="py-3 px-4 text-right">Pending Balance</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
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
                    No dispatches found.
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
                      <td className="py-3 px-4 font-mono font-bold text-indigo-400">
                        {d.dispatchNumber}
                      </td>
                      <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                        {formatDate(d.dispatchDate)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-white block">
                          {d.client?.shopName || d.client?.name}
                        </span>
                        <span className="text-[11px] text-slate-400">{d.client?.city}</span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-200">
                        {totalSets} sets
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-white">
                        {formatCurrencyINR(d.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">
                        {d.amountOutstanding > 0 ? (
                          <span className="text-rose-400">
                            {formatCurrencyINR(d.amountOutstanding)}
                          </span>
                        ) : (
                          <span className="text-emerald-400">Paid (₹0)</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            d.status === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : d.status === 'Overdue'
                              ? 'bg-rose-500/10 text-rose-400'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/warehouse/dispatches/${d._id}`}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-600 rounded-lg border border-indigo-800/40 transition-colors"
                        >
                          Challan Slip →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
