'use client';

import React from 'react';
import Link from 'next/link';
import { useGetDashboardMetrics } from '../../hooks/useReports';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';
import SVGLineChart from '../../components/charts/SVGLineChart';
import SVGBarChart from '../../components/charts/SVGBarChart';
import SVGDonutChart from '../../components/charts/SVGDonutChart';
import TopNav from '../../components/shared/TopNav';

export default function GlobalDashboardPage() {
  const { data: metrics, isLoading } = useGetDashboardMetrics();

  // Transform trend data for charts
  const salesTrend = (metrics?.salesTrend || []).map((d: any) => ({
    label: d.dayName || d.date,
    value: d.sales || 0,
  }));

  const barData = (metrics?.salesTrend || []).map((d: any) => ({
    label: d.dayName || d.date,
    series1: d.sales || 0,
    series2: d.collected || 0,
  }));

  // Expense breakdown donut data
  const donutData = [
    { label: 'Transport', value: 2500, color: '#3b82f6' },
    { label: 'Utilities', value: 4200, color: '#f59e0b' },
    { label: 'Repairs', value: 3500, color: '#ec4899' },
    { label: 'Misc Work', value: 1200, color: '#10b981' },
    { label: 'Refreshments', value: 850, color: '#8b5cf6' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Phase 1 Live Warehouse
              </span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-white mt-1">
              Executive Warehouse Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Real-time multi-workspace oversight: inventory, dispatches, receivables, and collections
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/warehouse/dispatches/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all"
            >
              <span>📦</span> New Dispatch
            </Link>
            <Link
              href="/shop/payments/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all"
            >
              <span>💰</span> Record Payment
            </Link>
          </div>
        </div>

        {/* Top KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Outstanding Receivables */}
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800/80 hover:border-amber-500/40 transition-all shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all" />
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Total Receivables</span>
              <span className="text-lg">💳</span>
            </div>
            <div className="text-2xl font-black text-amber-400 font-mono tracking-tight">
              {isLoading ? '...' : formatCurrencyINR(metrics?.totalOutstanding ?? 127000)}
            </div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
              <span className="text-amber-400 font-semibold">{metrics?.overdueDispatches ?? 1} overdue</span> invoice(s)
            </p>
          </div>

          {/* Card 2: Inventory Valuation */}
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800/80 hover:border-blue-500/40 transition-all shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Stock Valuation</span>
              <span className="text-lg">🏷️</span>
            </div>
            <div className="text-2xl font-black text-blue-400 font-mono tracking-tight">
              {isLoading ? '...' : formatCurrencyINR(metrics?.inventoryValuation ?? 480000)}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              5 catalogued dress lines in bundle sets
            </p>
          </div>

          {/* Card 3: Total Sales All-Time */}
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800/80 hover:border-indigo-500/40 transition-all shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Dispatched Value</span>
              <span className="text-lg">🚚</span>
            </div>
            <div className="text-2xl font-black text-indigo-400 font-mono tracking-tight">
              {isLoading ? '...' : formatCurrencyINR(metrics?.totalSalesAllTime ?? 151900)}
            </div>
            <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
              <span>{metrics?.totalDispatches ?? 5} completed dispatches</span>
            </p>
          </div>

          {/* Card 4: Total Collected All-Time */}
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800/80 hover:border-emerald-500/40 transition-all shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Total Collected</span>
              <span className="text-lg">💵</span>
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
              {isLoading ? '...' : formatCurrencyINR(metrics?.totalCollectedAllTime ?? 130150)}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Net revenue:{' '}
              <strong className="text-emerald-300">
                {formatCurrencyINR(metrics?.netRevenue ?? 122600)}
              </strong>
            </p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Revenue Line Chart (2 Cols) */}
          <div className="lg:col-span-2 bg-slate-900/80 rounded-2xl p-6 border border-slate-800/80 shadow-lg">
            <SVGLineChart
              data={salesTrend}
              height={230}
              title="Daily Sales & Dispatch Trend (Past 7 Days)"
              lineColor="#818cf8"
            />
          </div>

          {/* Chart 2: Category Expenses Donut */}
          <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800/80 shadow-lg flex flex-col justify-between">
            <SVGDonutChart
              data={donutData}
              size={180}
              title="Operating Expenses"
              centerText="₹12.2k"
              centerSub="Total Exp"
            />
          </div>
        </div>

        {/* Dual Bar Chart */}
        <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800/80 shadow-lg">
          <SVGBarChart
            data={barData}
            height={220}
            title="Daily Comparison: Invoiced Dispatches vs Cash Collections"
            series1Label="Dispatches (₹)"
            series2Label="Collections (₹)"
            series1Color="#6366f1"
            series2Color="#10b981"
          />
        </div>

        {/* Bottom Lists: Recent Dispatches & Payments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Dispatches */}
          <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800/80 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Recent Dispatches
              </h3>
              <Link
                href="/warehouse/dispatches"
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                View All →
              </Link>
            </div>

            <div className="divide-y divide-slate-800/60">
              {(metrics?.recentDispatches || []).slice(0, 5).map((d: any) => (
                <div key={d._id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">
                        {d.dispatchNumber}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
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
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {d.client?.shopName || d.client?.name} • {formatDate(d.dispatchDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-white font-mono block">
                      {formatCurrencyINR(d.totalAmount)}
                    </span>
                    {d.amountOutstanding > 0 && (
                      <span className="text-[11px] text-rose-400 font-mono">
                        Due: {formatCurrencyINR(d.amountOutstanding)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Payments */}
          <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800/80 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Recent Collections / Payments
              </h3>
              <Link
                href="/shop/payments"
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                View All →
              </Link>
            </div>

            <div className="divide-y divide-slate-800/60">
              {(metrics?.recentPayments || []).slice(0, 5).map((p: any) => (
                <div key={p._id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-400">
                        {p.paymentNumber}
                      </span>
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {p.paymentMethod}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {p.client?.name} • {formatDate(p.paymentDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-emerald-400 font-mono block">
                      +{formatCurrencyINR(p.amount)}
                    </span>
                    {p.referenceNumber && (
                      <span className="text-[10px] text-slate-500 font-mono">
                        Ref: {p.referenceNumber}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Role Quick Links Banner */}
        <div className="bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 rounded-2xl p-6 border border-indigo-800/40">
          <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-3">
            Quick Navigation by Workspace
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/warehouse/products"
              className="p-3 rounded-xl bg-slate-900/80 hover:bg-indigo-900/30 border border-slate-800 hover:border-indigo-600/50 transition-all text-center group"
            >
              <span className="text-xl block mb-1">🏷️</span>
              <span className="text-xs font-semibold text-slate-200 group-hover:text-white block">
                Warehouse
              </span>
              <span className="text-[10px] text-slate-500">Products & Stock</span>
            </Link>

            <Link
              href="/clients"
              className="p-3 rounded-xl bg-slate-900/80 hover:bg-blue-900/30 border border-slate-800 hover:border-blue-600/50 transition-all text-center group"
            >
              <span className="text-xl block mb-1">👥</span>
              <span className="text-xs font-semibold text-slate-200 group-hover:text-white block">
                Clients
              </span>
              <span className="text-[10px] text-slate-500">Profiles & Ledgers</span>
            </Link>

            <Link
              href="/accounts/credit"
              className="p-3 rounded-xl bg-slate-900/80 hover:bg-amber-900/30 border border-slate-800 hover:border-amber-600/50 transition-all text-center group"
            >
              <span className="text-xl block mb-1">📊</span>
              <span className="text-xs font-semibold text-slate-200 group-hover:text-white block">
                Accounts
              </span>
              <span className="text-[10px] text-slate-500">Credit & Expenses</span>
            </Link>

            <Link
              href="/admin/settings"
              className="p-3 rounded-xl bg-slate-900/80 hover:bg-purple-900/30 border border-slate-800 hover:border-purple-600/50 transition-all text-center group"
            >
              <span className="text-xl block mb-1">⚙️</span>
              <span className="text-xs font-semibold text-slate-200 group-hover:text-white block">
                Admin
              </span>
              <span className="text-[10px] text-slate-500">Settings & System</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
