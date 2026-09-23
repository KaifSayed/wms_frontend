'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetCreditRecords, useComputeEligibility, CreditRecord } from '../../../hooks/useCredit';
import { useGetClients } from '../../../hooks/useClients';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';
import EligibilityScoreDisplay from '../../../components/credit/EligibilityScoreDisplay';

export default function CreditRecordsPage() {
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const { data: records = [], isLoading } = useGetCreditRecords();
  const { data: clients = [] } = useGetClients();

  // If calculator opened, compute score for selected entity
  const activeClientId = selectedEntityId || (clients[0]?._id || '');
  const { data: eligibilityData, isLoading: isEligLoading } = useComputeEligibility(
    isCalculatorOpen ? activeClientId : ''
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Credit & Financing Records</h1>
          <p className="text-xs text-slate-400 mt-1">
            4-Component credit scoring, goods credit approvals, and exposure tracking.
          </p>
        </div>

        <button
          onClick={() => setIsCalculatorOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all self-start sm:self-auto"
        >
          <span>📊</span> Check Credit Eligibility
        </button>
      </div>

      {/* Credit Records Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Credit Code</th>
                <th className="py-3.5 px-4">Entity / Consignee</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4 text-right">Credit Approved</th>
                <th className="py-3.5 px-4 text-right">Repaid</th>
                <th className="py-3.5 px-4 text-right">Active Balance</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    Loading credit records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No credit records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {r.creditCode}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-white block">{r.entityName}</span>
                      <span className="text-[10px] text-slate-500">{r.entity}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">{r.creditType}</td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                      {formatCurrencyINR(r.amountOrValueApproved)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                      {formatCurrencyINR(r.amountRepaid)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-400">
                      {formatCurrencyINR(r.balance)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          r.status === 'Active'
                            ? 'bg-blue-500/10 text-blue-400'
                            : r.status === 'Overdue'
                            ? 'bg-rose-500/10 text-rose-400 animate-pulse'
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/accounts/credit/${r._id}`}
                        className="px-2.5 py-1 text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-600 rounded-lg border border-indigo-800/40 transition-colors"
                      >
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Credit Eligibility Calculator Modal */}
      {isCalculatorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Credit Eligibility Engine (4-Component Scoring)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Algorithm per PLAN.md Section 4: History (40%) + Dues (30%) + Tenure (15%) + Penalty (15%)
                </p>
              </div>
              <button
                onClick={() => setIsCalculatorOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Consignee / Client
                </label>
                <select
                  value={activeClientId}
                  onChange={(e) => setSelectedEntityId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.shopName || c.city}) — Outstanding:{' '}
                      {formatCurrencyINR(c.currentOutstanding)}
                    </option>
                  ))}
                </select>
              </div>

              {isEligLoading ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Computing 4-component eligibility metrics...
                </div>
              ) : eligibilityData ? (
                <EligibilityScoreDisplay eligibility={eligibilityData} />
              ) : null}

              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCalculatorOpen(false)}
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
