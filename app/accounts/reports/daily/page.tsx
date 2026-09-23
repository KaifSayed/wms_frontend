'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetDailyReport } from '../../../../hooks/useReports';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';

export default function DailyReportPage() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const { data: report, isLoading } = useGetDailyReport(selectedDate);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link href="/accounts/dashboard" className="hover:text-white">
              Reports
            </Link>
            <span>/</span>
            <span className="text-white">Daily Summary</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Daily Operational Summary</h1>
          <p className="text-xs text-slate-400">
            Daily reconciliation of dispatches invoiced, collections received, and cash outflows.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
          />
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow transition-all"
          >
            🖨️ Print Report
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="bg-slate-900/80 print:bg-white print:text-black rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 print:border-slate-300">
          <div>
            <h2 className="text-lg font-black text-white print:text-black uppercase">
              Vastra Warehouse Daily Settlement
            </h2>
            <span className="text-xs text-slate-400 print:text-slate-600">
              Audit Date: <strong>{selectedDate}</strong>
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 print:text-slate-600 block">Report Generated:</span>
            <span className="text-xs font-mono font-bold text-indigo-400 print:text-indigo-800">
              {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>

        {/* 4 Financial Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950 print:bg-slate-50 rounded-xl border border-slate-800 print:border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase block">Invoiced Dispatches</span>
            <span className="text-xl font-bold font-mono text-white print:text-slate-900">
              {isLoading ? '...' : formatCurrencyINR(report?.totalSales ?? 0)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">
              {report?.dispatchCount ?? 0} dispatch slips
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 rounded-xl border border-slate-800 print:border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase block">Collections Inflow</span>
            <span className="text-xl font-bold font-mono text-emerald-400 print:text-emerald-800">
              {isLoading ? '...' : formatCurrencyINR(report?.totalPayments ?? 0)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">
              {report?.paymentCount ?? 0} cash/UPI entries
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 rounded-xl border border-slate-800 print:border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase block">Operating Expenses</span>
            <span className="text-xl font-bold font-mono text-rose-400 print:text-rose-800">
              {isLoading ? '...' : formatCurrencyINR(report?.totalExpenses ?? 0)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">
              {report?.expenseCount ?? 0} claims approved
            </span>
          </div>

          <div className="p-4 bg-slate-950 print:bg-slate-50 rounded-xl border border-slate-800 print:border-slate-200">
            <span className="text-[10px] text-slate-500 uppercase block">Day Net Position</span>
            <span className="text-xl font-bold font-mono text-indigo-400 print:text-indigo-800">
              {isLoading ? '...' : formatCurrencyINR(report?.netRevenue ?? 0)}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">collections minus expenses</span>
          </div>
        </div>

        {/* Daily Dispatches Section */}
        <div>
          <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider mb-3">
            Day's Dispatches ({report?.dispatches?.length || 0})
          </h3>
          {(!report?.dispatches || report.dispatches.length === 0) ? (
            <p className="text-xs text-slate-500 py-3">No dispatches logged for this date.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 print:bg-slate-100 text-slate-400 print:text-slate-700 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-2">Dispatch #</th>
                    <th className="p-2">Client</th>
                    <th className="p-2">Payment Terms</th>
                    <th className="p-2 text-right">Invoiced (₹)</th>
                    <th className="p-2 text-right">Outstanding (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-slate-200">
                  {report.dispatches.map((d: any) => (
                    <tr key={d._id}>
                      <td className="p-2 font-mono font-bold text-indigo-400 print:text-indigo-800">
                        {d.dispatchNumber}
                      </td>
                      <td className="p-2 text-white print:text-black font-semibold">
                        {d.client?.shopName || d.client?.name}
                      </td>
                      <td className="p-2 text-slate-400">{d.paymentType}</td>
                      <td className="p-2 text-right font-mono font-bold text-white print:text-black">
                        {formatCurrencyINR(d.totalAmount)}
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-rose-400 print:text-rose-800">
                        {formatCurrencyINR(d.amountOutstanding)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
