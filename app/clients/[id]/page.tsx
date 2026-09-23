'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useGetClient, useGetClientLedger } from '../../../hooks/useClients';
import CreditScoreGauge from '../../../components/clients/CreditScoreGauge';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';
import TopNav from '../../../components/shared/TopNav';

export default function ClientProfilePage() {
  const params = useParams();
  const id = params?.id as string;

  const { data: client, isLoading: isClientLoading } = useGetClient(id);
  const { data: ledgerData, isLoading: isLedgerLoading } = useGetClientLedger(id);

  if (isClientLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <TopNav />
        <div className="py-20 text-center text-slate-500">Loading client profile...</div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <TopNav />
        <div className="py-20 text-center">
          <h2 className="text-xl font-bold text-white">Client Not Found</h2>
          <Link href="/clients" className="text-xs text-indigo-400 mt-2 inline-block">
            ← Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const dispatches = ledgerData?.dispatches || [];
  const payments = ledgerData?.payments || [];

  // Combine into unified chronological ledger
  const unifiedLedger = [
    ...dispatches.map((d: any) => ({
      type: 'DISPATCH',
      id: d._id,
      number: d.dispatchNumber,
      date: d.dispatchDate,
      debit: d.totalAmount, // Increases client due
      credit: 0,
      status: d.status,
      notes: d.notes || `${d.items?.length || 0} dress lines`,
    })),
    ...payments.map((p: any) => ({
      type: 'PAYMENT',
      id: p._id,
      number: p.paymentNumber,
      date: p.paymentDate,
      debit: 0,
      credit: p.amount, // Decreases client due
      status: 'Received',
      notes: `${p.paymentMethod} ${p.referenceNumber ? `(Ref: ${p.referenceNumber})` : ''}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Link href="/clients" className="hover:text-white">
            Client Directory
          </Link>
          <span>/</span>
          <span className="text-white">{client.name}</span>
        </div>

        {/* Profile Card & Credit Health Banner */}
        <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-800">
                  {client.clientCode}
                </span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-800/40">
                  Active Consignee
                </span>
              </div>
              <h1 className="text-2xl font-black text-white">{client.name}</h1>
              {client.shopName && (
                <p className="text-sm font-semibold text-slate-300 mt-1">🏬 {client.shopName}</p>
              )}
              <p className="text-xs text-slate-400 mt-2">
                📍 {client.address || 'Market St.'}, {client.city} • 📞 {client.phone}
              </p>
            </div>

            {/* Credit Score Gauge */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 shrink-0">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block text-center mb-2">
                Credit Health Gauge
              </span>
              <CreditScoreGauge score={client.creditScore} size={150} />
            </div>
          </div>

          {/* Financial Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                Current Due
              </span>
              <span className="text-xl font-bold text-amber-400 font-mono">
                {formatCurrencyINR(client.currentOutstanding)}
              </span>
              <span className="text-[10px] text-slate-500 block">unpaid balance</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                Approved Credit Limit
              </span>
              <span className="text-xl font-bold text-white font-mono">
                {formatCurrencyINR(client.creditLimit)}
              </span>
              <span className="text-[10px] text-slate-500 block">{client.creditPeriod} days credit</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                Total Invoiced
              </span>
              <span className="text-xl font-bold text-indigo-400 font-mono">
                {formatCurrencyINR(client.totalPurchased)}
              </span>
              <span className="text-[10px] text-slate-500 block">all-time dispatches</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                Total Paid
              </span>
              <span className="text-xl font-bold text-emerald-400 font-mono">
                {formatCurrencyINR(client.totalPaid)}
              </span>
              <span className="text-[10px] text-slate-500 block">cleared payments</span>
            </div>
          </div>
        </div>

        {/* Client Ledger Table */}
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Client Statement of Account (Ledger)</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Chronological timeline of dispatches (debit) and payments (credit).
              </p>
            </div>

            <Link
              href="/shop/payments/new"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow transition-colors"
            >
              + Record Payment
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference #</th>
                  <th className="py-3 px-4">Transaction Details</th>
                  <th className="py-3 px-4 text-right">Debit (Invoiced ₹)</th>
                  <th className="py-3 px-4 text-right">Credit (Paid ₹)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {isLedgerLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Loading ledger entries...
                    </td>
                  </tr>
                ) : unifiedLedger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No transaction entries found for this client.
                    </td>
                  </tr>
                ) : (
                  unifiedLedger.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-300">
                        {formatDate(row.date)}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-indigo-400">{row.number}</span>
                        <span className="text-[10px] text-slate-500 block uppercase">
                          {row.type}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-300">{row.notes}</td>

                      <td className="py-3 px-4 text-right font-mono font-bold">
                        {row.debit > 0 ? (
                          <span className="text-white">{formatCurrencyINR(row.debit)}</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold">
                        {row.credit > 0 ? (
                          <span className="text-emerald-400">+{formatCurrencyINR(row.credit)}</span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            row.status === 'Paid' || row.status === 'Received'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : row.status === 'Overdue'
                              ? 'bg-rose-500/10 text-rose-400 animate-pulse'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
