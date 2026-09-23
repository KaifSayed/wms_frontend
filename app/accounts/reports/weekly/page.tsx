'use client';

import React from 'react';
import Link from 'next/link';
import { useGetWeeklyReport } from '../../../../hooks/useReports';
import { formatCurrencyINR } from '../../../../utils/formatters';
import SVGBarChart from '../../../../components/charts/SVGBarChart';

export default function WeeklyReportPage() {
  const { data: report, isLoading } = useGetWeeklyReport();

  const barData = (report?.dailyBreakdown || []).map((d: any) => ({
    label: d.dayName,
    series1: d.sales || 0,
    series2: d.collected || 0,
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
            <span className="text-white">Weekly Performance</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">7-Day Performance Analysis</h1>
          <p className="text-xs text-slate-400">
            Compare daily dispatch volume against cash and bank collections.
          </p>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">7-Day Sales Dispatched</span>
          <span className="text-2xl font-black font-mono text-indigo-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalSales ?? 0)}
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">7-Day Collections</span>
          <span className="text-2xl font-black font-mono text-emerald-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalCollected ?? 0)}
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">7-Day Overhead Expenses</span>
          <span className="text-2xl font-black font-mono text-rose-400">
            {isLoading ? '...' : formatCurrencyINR(report?.totalExpenses ?? 0)}
          </span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase block">Net Cash Realization</span>
          <span className="text-2xl font-black font-mono text-white">
            {isLoading ? '...' : formatCurrencyINR(report?.netProfit ?? 0)}
          </span>
        </div>
      </div>

      {/* Bar Chart Comparison */}
      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        <SVGBarChart
          data={barData}
          height={240}
          title="7-Day Comparison: Dispatched Value vs Collections"
          series1Label="Dispatched (₹)"
          series2Label="Collected (₹)"
          series1Color="#818cf8"
          series2Color="#34d399"
        />
      </div>

      {/* Daily Breakdown Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4 text-right">Invoiced Sales</th>
                <th className="py-3 px-4 text-right">Cash / UPI Collections</th>
                <th className="py-3 px-4 text-right">Expenses</th>
                <th className="py-3 px-4 text-right">Net Flow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {(report?.dailyBreakdown || []).map((d: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-slate-400">{d.date}</td>
                  <td className="py-3 px-4 font-bold text-white">{d.dayName}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-indigo-400">
                    {formatCurrencyINR(d.sales)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                    +{formatCurrencyINR(d.collected)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-rose-400">
                    -{formatCurrencyINR(d.expenses)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold">
                    <span className={d.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                      {formatCurrencyINR(d.net)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
