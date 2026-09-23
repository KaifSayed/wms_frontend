'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetPayments } from '../../../hooks/usePayments';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const METHODS = ['All', 'Cash', 'UPI', 'Bank Transfer', 'Cheque'] as const;

export default function PaymentsHistoryPage() {
  const [method, setMethod] = useState<(typeof METHODS)[number]>('All');
  const { data: payments = [], isLoading } = useGetPayments({
    paymentMethod: method === 'All' ? undefined : method,
  });

  const totalCollected = payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Payment Collections History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Audit settled payments, UPI transfers, cheques, and cash receipts.
          </p>
        </div>

        <Link
          href="/shop/payments/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all self-start sm:self-auto"
        >
          <span>💰</span> + Record New Payment
        </Link>
      </div>

      {/* Metric & Method Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            Total Collections Filtered
          </span>
          <span className="text-xl font-bold font-mono text-emerald-400">
            {formatCurrencyINR(totalCollected)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                method === m
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-white bg-slate-950 border border-slate-800'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Receipt #</th>
                <th className="py-3.5 px-4">Client Name</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Reference / UTR #</th>
                <th className="py-3.5 px-4 text-right">Amount Received</th>
                <th className="py-3.5 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading payments...
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No payment records found.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      {p.paymentNumber}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-white block">
                        {p.client?.shopName || p.client?.name}
                      </span>
                      <span className="text-[11px] text-slate-400">{p.client?.city}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                      {formatDate(p.paymentDate)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-200">
                        {p.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-400">
                      {p.referenceNumber || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-400 text-sm">
                      +{formatCurrencyINR(p.amount)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">
                      {p.notes || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
