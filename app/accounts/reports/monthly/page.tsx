'use client';

import React from 'react';
import Link from 'next/link';
import { useGetMonthlyReport } from '../../../../hooks/useReports';
import { formatCurrencyINR } from '../../../../utils/formatters';
import SVGDonutChart from '../../../../components/charts/SVGDonutChart';

export default function MonthlyReportPage() {
  const { data: report, isLoading } = useGetMonthlyReport();

  // Format category donut data
  const expObj = report?.expenseByCategory || {};
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b'];
  const donutData = Object.keys(expObj).map((cat, idx) => ({
    label: cat,
    value: expObj[cat],
    color: colors[idx % colors.length],
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link href="/accounts/dashboard" className="hover:text-white">
              Reports
            </Link>
            <span>/</span>
            <span className="text-white">Monthly Review</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Monthly Business Audit (30 Days)</h1>
          <p className="text-xs text-slate-400">
            Broad review of order revenue, overhead costs, and premier purchasing clients.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">30-Day Sales Dispatched</span>
          <span className="text-2xl font-black font-mono text-indigo-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalSales ?? 0)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">
            {report?.dispatchCount ?? 0} deliveries
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">Total Collections</span>
          <span className="text-2xl font-black font-mono text-emerald-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalCollected ?? 0)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">
            {report?.paymentCount ?? 0} settlements
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">Operating Expenses</span>
          <span className="text-2xl font-black font-mono text-rose-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalExpenses ?? 0)}
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">overhead costs</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">Net Margin</span>
          <span className="text-2xl font-black font-mono text-white">
            {isLoading ? '...' : formatCurrencyINR(report?.netProfit ?? 0)}
          </span>
          <span className="text-[10px] text-emerald-400 block mt-1">retained surplus</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expenses Donut */}
        <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            Expense Allocation Breakdown
          </h3>
          <SVGDonutChart data={donutData} size={190} centerText="30 Days" centerSub="Expenses" />
        </div>

        {/* Top Clients Ranking */}
        <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
            Top Boutique Consignees by Volume
          </h3>
          <div className="divide-y divide-slate-800/60 text-xs">
            {(report?.topClients || []).map((c: any, idx: number) => (
              <div key={c._id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 font-mono font-bold flex items-center justify-center text-xs">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-bold text-white block">{c.shopName || c.name}</span>
                    <span className="text-[11px] text-slate-400">
                      📍 {c.city} • Credit: {c.creditScore}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-indigo-400 block">
                    {formatCurrencyINR(c.totalPurchased)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Paid: {formatCurrencyINR(c.totalPaid)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
