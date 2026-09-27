'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Package,
  Truck,
  Users,
  AlertCircle,
  Clock,
  Layers,
  Search,
  Download,
  Printer,
  Calendar,
  Filter,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RefreshCcw,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import {
  useGetDashboardMetrics,
  useGetDailyReport,
  useGetInventoryReport,
  useGetOutstandingReport,
  useGetExpenseSummary,
} from '../../../hooks/useReports';
import { useGetDispatches } from '../../../hooks/useDispatches';
import { useGetExpenses } from '../../../hooks/useExpenses';
import { useGetGoodsReturns } from '../../../hooks/useGoodsReturn';
import { formatINR, formatINRShort, formatDate } from '../../../utils/formatters';
import PdfReportModal from '../../../components/admin/PdfReportModal';

/* ------------------------------------------------------------------ */
/*  Helper: ensure value is always an array                           */
/* ------------------------------------------------------------------ */
function toArray<T>(v: any): T[] {
  if (Array.isArray(v)) return v;
  return [];
}

type PeriodFilter = 'today' | '7days' | '30days' | 'all';
type DetailTab = 'dispatches' | 'expenses' | 'inventory' | 'receivables' | 'returns';

export default function ReportsPage() {
  /* ─── State ─── */
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [activeTab, setActiveTab] = useState<DetailTab>('dispatches');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  /* ─── Queries ─── */
  const { data: metrics, isLoading: mLoad, refetch: refetchMetrics } = useGetDashboardMetrics();
  const { data: dailyData, isLoading: dLoad } = useGetDailyReport(selectedDate);
  const { data: invData, isLoading: iLoad } = useGetInventoryReport();
  const { data: outData, isLoading: oLoad } = useGetOutstandingReport();
  const { data: expSummary, isLoading: eLoad } = useGetExpenseSummary();
  const { data: allDispatchesRaw } = useGetDispatches();
  const { data: allExpensesRaw } = useGetExpenses();
  const { data: allReturnsRaw } = useGetGoodsReturns();

  /* ─── Normalized Data ─── */
  const allDispatches = toArray<any>(allDispatchesRaw);
  const allExpenses = toArray<any>(allExpensesRaw);
  const allReturns = toArray<any>(allReturnsRaw);
  const invItems = toArray<any>(invData?.items || invData?.stock || invData);
  const outClients = toArray<any>(outData?.clients);

  /* ─── Date Filter Logic ─── */
  const now = new Date();
  const filteredDispatches = useMemo(() => {
    let list = allDispatches;
    if (period === 'today') {
      const todayStr = now.toISOString().slice(0, 10);
      list = list.filter((d) => d.dispatchDate?.slice(0, 10) === todayStr);
    } else if (period === '7days') {
      const past7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      list = list.filter((d) => new Date(d.dispatchDate) >= past7);
    } else if (period === '30days') {
      const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      list = list.filter((d) => new Date(d.dispatchDate) >= past30);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((d) => {
        const dNum = d.dispatchNumber?.toLowerCase() || '';
        const cName = typeof d.client === 'object' ? (d.client?.name || d.client?.shopName || '').toLowerCase() : '';
        const city = typeof d.client === 'object' ? (d.client?.city || '').toLowerCase() : '';
        return dNum.includes(q) || cName.includes(q) || city.includes(q);
      });
    }
    return list;
  }, [allDispatches, period, searchQuery]);

  const filteredExpenses = useMemo(() => {
    let list = allExpenses;
    if (period === 'today') {
      const todayStr = now.toISOString().slice(0, 10);
      list = list.filter((e) => e.expenseDate?.slice(0, 10) === todayStr);
    } else if (period === '7days') {
      const past7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      list = list.filter((e) => new Date(e.expenseDate) >= past7);
    } else if (period === '30days') {
      const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      list = list.filter((e) => new Date(e.expenseDate) >= past30);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((e) => {
        const code = e.expenseCode?.toLowerCase() || '';
        const desc = e.description?.toLowerCase() || '';
        const cat = e.category?.toLowerCase() || '';
        return code.includes(q) || desc.includes(q) || cat.includes(q);
      });
    }
    return list;
  }, [allExpenses, period, searchQuery]);

  /* ─── Top Cards Computed Stats ─── */
  const totalSalesVal = useMemo(() => {
    if (period === 'all') return metrics?.totalSalesAllTime ?? 0;
    return filteredDispatches.reduce((acc, d) => acc + (d.totalAmount || 0), 0);
  }, [period, metrics, filteredDispatches]);

  const totalSetsSold = useMemo(() => {
    if (period === 'all' && metrics?.totalSetsSoldAllTime) return metrics.totalSetsSoldAllTime;
    return filteredDispatches.reduce(
      (acc, d) => acc + (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0),
      0
    );
  }, [period, metrics, filteredDispatches]);

  const totalExpenseVal = useMemo(() => {
    if (period === 'all') return metrics?.totalExpensesAllTime ?? 0;
    return filteredExpenses
      .filter((e) => e.status === 'Approved' || e.status === 'Paid')
      .reduce((acc, e) => acc + (e.amount || 0), 0);
  }, [period, metrics, filteredExpenses]);

  /* ─── Trend Data for Business Graph ─── */
  const trendData = useMemo(() => {
    const rawTrend = toArray<any>(metrics?.salesTrend);
    if (rawTrend.length > 0) return rawTrend;
    // Fallback past 7 days synthesized
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      days.push({
        date: d.toISOString().slice(0, 10),
        dayName: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: 0,
        expenses: 0,
        net: 0,
      });
    }
    return days;
  }, [metrics]);

  /* ─── Top Products for Product Graph ─── */
  const topProducts = useMemo(() => {
    const fromMetrics = toArray<any>(metrics?.topSellingProducts);
    if (fromMetrics.length > 0) return fromMetrics.slice(0, 6);

    // Compute on the fly from dispatches
    const pMap: Record<string, { name: string; code: string; sets: number; rev: number }> = {};
    for (const d of allDispatches) {
      for (const item of d.items || []) {
        if (!item.product) continue;
        const pObj = typeof item.product === 'object' ? item.product : null;
        const pid = pObj?._id || item.product;
        if (!pMap[pid]) {
          pMap[pid] = {
            name: pObj?.name || 'Product',
            code: pObj?.productCode || 'PW--',
            sets: 0,
            rev: 0,
          };
        }
        pMap[pid].sets += Number(item.quantitySets || 0);
        pMap[pid].rev += Number(item.totalAmount || 0);
      }
    }
    return Object.values(pMap)
      .sort((a, b) => b.sets - a.sets)
      .slice(0, 6)
      .map((p) => ({
        productName: p.name,
        productCode: p.code,
        totalSetsSold: p.sets,
        totalRevenue: p.rev,
      }));
  }, [metrics, allDispatches]);

  /* ─── CSV Export Functionality ─── */
  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = `WMS_Report_${period}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (activeTab === 'dispatches') {
      headers = ['Dispatch #', 'Client Name', 'Shop Name', 'City', 'Date', 'Total Sets', 'Total Amount (INR)', 'Amount Paid', 'Outstanding', 'Status'];
      rows = filteredDispatches.map((d) => {
        const c = typeof d.client === 'object' ? d.client : {};
        const sets = (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0);
        return [
          d.dispatchNumber,
          c.name || '—',
          c.shopName || '—',
          c.city || '—',
          formatDate(d.dispatchDate),
          sets,
          d.totalAmount,
          d.amountPaid,
          d.amountOutstanding,
          d.status,
        ];
      });
    } else if (activeTab === 'expenses') {
      headers = ['Expense Code', 'Description', 'Category', 'Amount (INR)', 'Status', 'Date'];
      rows = filteredExpenses.map((e) => [
        e.expenseCode,
        e.description,
        e.category,
        e.amount,
        e.status,
        formatDate(e.expenseDate),
      ]);
    } else if (activeTab === 'inventory') {
      headers = ['Product Code', 'Product Name', 'Workshop', 'Received Sets', 'Dispatched Sets', 'Returned Sets', 'Current Stock', 'Status'];
      rows = invItems.map((item) => {
        const p = typeof item.product === 'object' ? item.product : {};
        return [
          p.productCode || '—',
          p.name || '—',
          p.workshop || '—',
          item.totalReceived || 0,
          item.totalDispatched || 0,
          item.totalReturned || 0,
          item.currentStock || 0,
          item.status,
        ];
      });
    } else if (activeTab === 'receivables') {
      headers = ['Client Code', 'Owner Name', 'Shop Name', 'City', 'Phone', 'Total Purchased', 'Total Paid', 'Current Outstanding', 'Credit Score'];
      rows = outClients.map((c) => [
        c.clientCode,
        c.name,
        c.shopName,
        c.city || '—',
        c.phone,
        c.totalPurchased || 0,
        c.totalPaid || 0,
        c.currentOutstanding || 0,
        c.creditScore,
      ]);
    }

    if (rows.length === 0) {
      alert('No records available to export for the selected filter.');
      return;
    }

    const csvContent = [
      headers.join(','),
      ...rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  /* ─── PDF Report Preview & Print ─── */
  const handlePrintPDF = () => {
    setIsPdfModalOpen(true);
  };

  /* ─── Status Pill Helpers ─── */
  const getStatusBadgeClass = (status?: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'approved':
      case 'in stock':
      case 'excellent':
        return 'pill-success';
      case 'partial':
      case 'good':
        return 'pill-info';
      case 'pending':
      case 'low stock':
      case 'average':
        return 'pill-warning';
      case 'overdue':
      case 'out of stock':
      case 'rejected':
      case 'poor':
        return 'pill-danger';
      default:
        return 'pill-default';
    }
  };

  /* ─── Chart Calculations ─── */
  const maxTrendVal = useMemo(() => {
    const maxVal = Math.max(
      ...trendData.map((d) => Math.max(Number(d.sales) || 0, Number(d.expenses) || 0)),
      10000
    );
    return Math.ceil(maxVal * 1.15);
  }, [trendData]);

  const maxProductSold = useMemo(() => {
    return Math.max(...topProducts.map((p) => p.totalSetsSold || 0), 10);
  }, [topProducts]);

  return (
    <div className="report-container">
      {/* ════════════════════════════════════════════════════════════
          1. HEADER SECTION (Matches Report.png top section)
      ════════════════════════════════════════════════════════════ */}
      <header className="report-header">
        <div className="report-title-area">
          <div className="title-row">
            <h1 className="main-title">Report</h1>
            <span className="badge-bi">
              <Sparkles size={13} className="text-amber-500" />
              Intelligence Hub
            </span>
          </div>
          <p className="main-description">
            Complete business visibility — real-time sales revenue, operational expense control, warehouse stock velocity, and client credit status.
          </p>
        </div>

        {/* ── Top Right Two Large Stat Cards (from Report.png) ── */}
        <div className="header-stat-cards">
          {/* Card 1: Total Sales */}
          <div className="h-stat-card card-sales">
            <div className="h-stat-top">
              <span className="h-stat-title">Total Sales</span>
              <div className="h-stat-icon-wrap icon-green">
                <TrendingUp size={16} />
              </div>
            </div>
            <div className="h-stat-value">
              {mLoad ? '...' : formatINRShort(totalSalesVal)}
            </div>
            <div className="h-stat-footer">
              <span className="h-stat-sub">
                <strong>{totalSetsSold.toLocaleString('en-IN')}</strong> sets sold
              </span>
              <span className="h-stat-pill pill-green">
                <ArrowUpRight size={11} /> {filteredDispatches.length} orders
              </span>
            </div>
          </div>

          {/* Card 2: Total Expense */}
          <div className="h-stat-card card-expense">
            <div className="h-stat-top">
              <span className="h-stat-title">Total Expense</span>
              <div className="h-stat-icon-wrap icon-red">
                <TrendingDown size={16} />
              </div>
            </div>
            <div className="h-stat-value">
              {mLoad ? '...' : formatINRShort(totalExpenseVal)}
            </div>
            <div className="h-stat-footer">
              <span className="h-stat-sub">
                <strong>{filteredExpenses.length}</strong> operational costs
              </span>
              <span className="h-stat-pill pill-red">
                <ArrowDownRight size={11} /> Spent
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════
          2. FILTER & ACTION BAR (Matches Report.png filter bar)
      ════════════════════════════════════════════════════════════ */}
      <section className="filter-actions-bar">
        <div className="filter-left-group">
          {/* Quick Period Buttons: [Today | 7 Days | 30 Days | All Time] */}
          <div className="period-segmented-control">
            <button
              type="button"
              id="filter-today-btn"
              className={`period-btn ${period === 'today' ? 'period-btn-active' : ''}`}
              onClick={() => setPeriod('today')}
            >
              Today
            </button>
            <button
              type="button"
              id="filter-7days-btn"
              className={`period-btn ${period === '7days' ? 'period-btn-active' : ''}`}
              onClick={() => setPeriod('7days')}
            >
              7 Days
            </button>
            <button
              type="button"
              id="filter-30days-btn"
              className={`period-btn ${period === '30days' ? 'period-btn-active' : ''}`}
              onClick={() => setPeriod('30days')}
            >
              30 Days
            </button>
            <button
              type="button"
              id="filter-all-btn"
              className={`period-btn ${period === 'all' ? 'period-btn-active' : ''}`}
              onClick={() => setPeriod('all')}
            >
              All Time
            </button>
          </div>

          {/* Search Input from Report.png [Search] */}
          <div className="search-input-box">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              id="report-search-input"
              placeholder="Search dispatches, products, clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-field"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                title="Clear Search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="filter-right-group">
          {/* Date Picker Dropdown [Select date ⌵] from Report.png */}
          <div className="date-picker-wrap">
            <Calendar size={14} className="calendar-icon" />
            <input
              type="date"
              id="report-date-picker"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setPeriod('today');
              }}
              className="native-date-input"
              title="Filter by Specific Date"
            />
          </div>

          {/* Action: CSV Button from Report.png [CSV] */}
          <button
            type="button"
            id="export-csv-btn"
            className="action-btn-secondary"
            onClick={handleExportCSV}
            title="Download CSV Spreadsheet"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>

          {/* Action: PDF Report Button from Report.png [Pdf report] */}
          <button
            type="button"
            id="export-pdf-btn"
            className="action-btn-primary"
            onClick={handlePrintPDF}
            title="Print or Save as PDF Report"
          >
            <Printer size={14} />
            <span>Pdf report</span>
          </button>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          3. TWO SIDE-BY-SIDE MAIN GRAPHS (Centerpiece of Report.png)
      ════════════════════════════════════════════════════════════ */}
      <section className="charts-grid-row">
        {/* ── Left Graph: Business graph: Sales vs Expense ── */}
        <div className="chart-panel card-business-graph">
          <div className="chart-header">
            <div>
              <span className="chart-label-prefix">Business graph:</span>
              <h2 className="chart-main-title">Sales vs Expense</h2>
            </div>
            <div className="chart-legend">
              <span className="legend-item legend-sales">
                <span className="legend-dot dot-green" /> Sales (Rs)
              </span>
              <span className="legend-item legend-expense">
                <span className="legend-dot dot-red" /> Expense (Rs)
              </span>
            </div>
          </div>

          {/* SVG Area / Line Chart */}
          <div className="svg-chart-container">
            <svg viewBox="0 0 540 210" className="trend-svg" preserveAspectRatio="none">
              <defs>
                <linearGradient id="salesGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Y-Axis Label */}
              <text x="14" y="24" className="svg-axis-label">Rs (₹)</text>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = 35 + (1 - ratio) * 135;
                const val = Math.round(maxTrendVal * ratio);
                return (
                  <g key={idx}>
                    <line x1="55" y1={y} x2="520" y2={y} className="svg-grid-line" />
                    <text x="48" y={y + 4} textAnchor="end" className="svg-tick-label">
                      {val >= 100000 ? `${(val / 100000).toFixed(1)}L` : val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    </text>
                  </g>
                );
              })}

              {/* Data Path Generation */}
              {(() => {
                const pointsCount = trendData.length;
                if (pointsCount < 2) return null;
                const stepX = (520 - 65) / (pointsCount - 1);

                const salesPoints = trendData.map((d, i) => {
                  const x = 65 + i * stepX;
                  const ratio = Math.min((Number(d.sales) || 0) / maxTrendVal, 1);
                  const y = 170 - ratio * 135;
                  return { x, y, val: d.sales, day: d.dayName, date: d.date };
                });

                const expensePoints = trendData.map((d, i) => {
                  const x = 65 + i * stepX;
                  const ratio = Math.min((Number(d.expenses) || 0) / maxTrendVal, 1);
                  const y = 170 - ratio * 135;
                  return { x, y, val: d.expenses, day: d.dayName, date: d.date };
                });

                const salesLineD = salesPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                const salesAreaD = `${salesLineD} L ${salesPoints[salesPoints.length - 1].x} 170 L ${salesPoints[0].x} 170 Z`;

                const expLineD = expensePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                const expAreaD = `${expLineD} L ${expensePoints[expensePoints.length - 1].x} 170 L ${expensePoints[0].x} 170 Z`;

                return (
                  <>
                    {/* Areas */}
                    <path d={salesAreaD} fill="url(#salesGradient)" />
                    <path d={expAreaD} fill="url(#expenseGradient)" />

                    {/* Lines */}
                    <path d={salesLineD} fill="none" stroke="#10b981" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={expLineD} fill="none" stroke="#ef4444" strokeWidth="2.3" strokeDasharray="4 3" strokeLinecap="round" />

                    {/* Dots & X-Labels */}
                    {salesPoints.map((p, i) => (
                      <g key={i} onMouseEnter={() => setHoveredTrendIdx(i)} onMouseLeave={() => setHoveredTrendIdx(null)}>
                        {/* Vertical Hover Crosshair */}
                        {hoveredTrendIdx === i && (
                          <line x1={p.x} y1="35" x2={p.x} y2="170" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 2" />
                        )}

                        {/* Sales Dot */}
                        <circle cx={p.x} cy={p.y} r={hoveredTrendIdx === i ? 6 : 4} fill="#10b981" stroke="#ffffff" strokeWidth="2" className="chart-dot" />

                        {/* Expense Dot */}
                        <circle cx={expensePoints[i].x} cy={expensePoints[i].y} r={hoveredTrendIdx === i ? 5 : 3.5} fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" className="chart-dot" />

                        {/* X-axis Day Label */}
                        <text x={p.x} y="192" textAnchor="middle" className={`svg-x-label ${hoveredTrendIdx === i ? 'svg-x-active' : ''}`}>
                          {p.day}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>

            {/* Interactive Floating Tooltip */}
            {hoveredTrendIdx !== null && trendData[hoveredTrendIdx] && (
              <div
                className="chart-tooltip"
                style={{
                  left: `${15 + (hoveredTrendIdx / Math.max(trendData.length - 1, 1)) * 70}%`,
                }}
              >
                <div className="tooltip-date">
                  {trendData[hoveredTrendIdx].dayName} • {formatDate(trendData[hoveredTrendIdx].date)}
                </div>
                <div className="tooltip-row text-emerald-600 font-bold">
                  <span>Sales:</span>
                  <span>{formatINR(trendData[hoveredTrendIdx].sales || 0)}</span>
                </div>
                <div className="tooltip-row text-rose-600 font-bold">
                  <span>Expenses:</span>
                  <span>{formatINR(trendData[hoveredTrendIdx].expenses || 0)}</span>
                </div>
                <div className="tooltip-row text-slate-700 font-medium pt-1 border-t border-slate-200">
                  <span>Net Margin:</span>
                  <span>
                    {formatINR((trendData[hoveredTrendIdx].sales || 0) - (trendData[hoveredTrendIdx].expenses || 0))}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="chart-bottom-caption">
            <span className="caption-time">time (past 7 operating days)</span>
            <div className="caption-stat">
              Net Profit Margin:{' '}
              <strong className="text-emerald-600">
                {totalSalesVal > 0 ? `${Math.round(((totalSalesVal - totalExpenseVal) / totalSalesVal) * 100)}%` : '0%'}
              </strong>
            </div>
          </div>
        </div>

        {/* ── Right Graph: Product graph: Most sold Product ── */}
        <div className="chart-panel card-product-graph">
          <div className="chart-header">
            <div>
              <span className="chart-label-prefix">Product graph:</span>
              <h2 className="chart-main-title">Most sold Product</h2>
            </div>
            <div className="rank-legend-tag">
              <ShoppingBag size={13} />
              <span>All-Time Rankings</span>
            </div>
          </div>

          {/* Horizontal Ranking Bar Chart */}
          <div className="ranking-chart-body">
            {topProducts.length === 0 ? (
              <div className="empty-chart-notice">
                <Package size={28} className="text-slate-400 mb-2" />
                <p>No product dispatches recorded yet.</p>
              </div>
            ) : (
              <div className="ranking-bars-list">
                {topProducts.map((p, idx) => {
                  const pct = Math.min(Math.round((p.totalSetsSold / maxProductSold) * 100), 100);
                  const rankBadgeClass =
                    idx === 0 ? 'rank-gold' : idx === 1 ? 'rank-silver' : idx === 2 ? 'rank-bronze' : 'rank-standard';

                  return (
                    <div key={idx} className="ranking-bar-item">
                      <div className="bar-meta-row">
                        <div className="product-identity">
                          <span className={`rank-badge ${rankBadgeClass}`}>#{idx + 1}</span>
                          <span className="product-title" title={p.productName}>
                            {p.productName}
                          </span>
                          <span className="sku-tag">{p.productCode}</span>
                        </div>
                        <div className="product-numbers">
                          <span className="sets-count">{p.totalSetsSold} sets</span>
                          <span className="revenue-num">{formatINRShort(p.totalRevenue)}</span>
                        </div>
                      </div>

                      <div className="bar-track">
                        <div
                          className={`bar-fill bar-fill-${Math.min(idx + 1, 4)}`}
                          style={{ width: `${Math.max(pct, 6)}%` }}
                        >
                          <span className="bar-glow" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="chart-bottom-caption">
            <span className="caption-time">Ranking vs No. of sold (all time)</span>
            <span className="caption-stat">
              Top SKU: <strong>{topProducts[0]?.productName || '—'}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          4. "OTHER DETAIL BELOW ACCORDING TO THIS PROJECT DATA"
      ════════════════════════════════════════════════════════════ */}
      <section className="details-section">
        <div className="details-header-row">
          <div>
            <h3 className="details-title">Other Detail below according to this project Data</h3>
            <p className="details-sub">
              Granular audit trail & inventory breakdown synchronized with database transactions.
            </p>
          </div>

          {/* Sub-Tabs Navigation */}
          <div className="details-tabs-nav">
            <button
              type="button"
              id="tab-dispatches"
              className={`details-tab-btn ${activeTab === 'dispatches' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('dispatches')}
            >
              <Truck size={14} />
              <span>Sales & Dispatches</span>
              <span className="count-chip">{filteredDispatches.length}</span>
            </button>

            <button
              type="button"
              id="tab-expenses"
              className={`details-tab-btn ${activeTab === 'expenses' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('expenses')}
            >
              <IndianRupee size={14} />
              <span>Expenses</span>
              <span className="count-chip">{filteredExpenses.length}</span>
            </button>

            <button
              type="button"
              id="tab-inventory"
              className={`details-tab-btn ${activeTab === 'inventory' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('inventory')}
            >
              <Package size={14} />
              <span>Inventory</span>
              <span className="count-chip">{invItems.length}</span>
            </button>

            <button
              type="button"
              id="tab-receivables"
              className={`details-tab-btn ${activeTab === 'receivables' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('receivables')}
            >
              <Users size={14} />
              <span>Receivables</span>
              <span className="count-chip">{outClients.length}</span>
            </button>

            <button
              type="button"
              id="tab-returns"
              className={`details-tab-btn ${activeTab === 'returns' ? 'tab-btn-active' : ''}`}
              onClick={() => setActiveTab('returns')}
            >
              <RefreshCcw size={14} />
              <span>Goods Return</span>
              <span className="count-chip">{allReturns.length}</span>
            </button>
          </div>
        </div>

        {/* ── Tab 1: Sales & Dispatches ── */}
        {activeTab === 'dispatches' && (
          <div className="table-card">
            <div className="table-responsive">
              <table className="wms-data-table">
                <thead>
                  <tr>
                    <th>Dispatch #</th>
                    <th>Client / Shop</th>
                    <th>City</th>
                    <th>Items & Sets</th>
                    <th>Total Value</th>
                    <th>Paid</th>
                    <th>Outstanding</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDispatches.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="table-empty-cell">
                        No dispatches found matching current filter or search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredDispatches.map((d) => {
                      const c = typeof d.client === 'object' ? d.client : {};
                      const sets = (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0);

                      return (
                        <tr key={d._id} className="table-row-hover">
                          <td>
                            <span className="code-badge">{d.dispatchNumber}</span>
                          </td>
                          <td>
                            <div className="font-semibold text-slate-900">{c.shopName || c.name || 'Wholesale Client'}</div>
                            <div className="text-xs text-slate-500">{c.name}</div>
                          </td>
                          <td>
                            <span className="city-pill">{c.city || 'India'}</span>
                          </td>
                          <td>
                            <span className="font-semibold text-slate-800">{sets} sets</span>
                            <span className="text-xs text-slate-400 ml-1">({d.items?.length || 0} SKU)</span>
                          </td>
                          <td className="font-bold text-slate-900">{formatINR(d.totalAmount)}</td>
                          <td className="text-emerald-600 font-semibold">{formatINR(d.amountPaid || 0)}</td>
                          <td>
                            <span className={d.amountOutstanding > 0 ? 'text-amber-600 font-bold' : 'text-slate-400'}>
                              {formatINR(d.amountOutstanding || 0)}
                            </span>
                          </td>
                          <td>
                            <span className={`status-pill ${getStatusBadgeClass(d.status)}`}>{d.status}</span>
                          </td>
                          <td className="text-xs text-slate-500 whitespace-nowrap">{formatDate(d.dispatchDate)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Tab 2: Expenses ── */}
        {activeTab === 'expenses' && (
          <div className="expenses-panel-layout">
            {/* Category summary cards */}
            <div className="expense-category-grid">
              {Object.entries(expSummary?.byCategory || {}).map(([cat, amt]) => (
                <div key={cat} className="category-kpi-card">
                  <div className="cat-name">{cat}</div>
                  <div className="cat-amt">{formatINR(Number(amt))}</div>
                </div>
              ))}
            </div>

            <div className="table-card">
              <div className="table-responsive">
                <table className="wms-data-table">
                  <thead>
                    <tr>
                      <th>Expense Code</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="table-empty-cell">
                          No operating expenses found.
                        </td>
                      </tr>
                    ) : (
                      filteredExpenses.map((e) => (
                        <tr key={e._id} className="table-row-hover">
                          <td>
                            <span className="code-badge">{e.expenseCode}</span>
                          </td>
                          <td className="font-medium text-slate-800">{e.description}</td>
                          <td>
                            <span className="category-badge">{e.category}</span>
                          </td>
                          <td className="font-bold text-rose-600">{formatINR(e.amount)}</td>
                          <td>
                            <span className={`status-pill ${getStatusBadgeClass(e.status)}`}>{e.status}</span>
                          </td>
                          <td className="text-xs text-slate-500 whitespace-nowrap">{formatDate(e.expenseDate)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 3: Inventory ── */}
        {activeTab === 'inventory' && (
          <div className="inventory-panel-layout">
            <div className="inv-kpi-row">
              <div className="inv-kpi-box">
                <span className="kpi-label">Total In-Stock Sets</span>
                <span className="kpi-value">
                  {invItems.reduce((acc: number, it: any) => acc + (Number(it.currentStock) || 0), 0)} sets
                </span>
              </div>
              <div className="inv-kpi-box">
                <span className="kpi-label">Active SKUs</span>
                <span className="kpi-value">{invItems.length} Products</span>
              </div>
              <div className="inv-kpi-box">
                <span className="kpi-label">Low / Out of Stock</span>
                <span className="kpi-value text-amber-600">
                  {invItems.filter((i) => i.currentStock <= 10).length} items
                </span>
              </div>
            </div>

            <div className="table-card">
              <div className="table-responsive">
                <table className="wms-data-table">
                  <thead>
                    <tr>
                      <th>SKU Code</th>
                      <th>Product Name</th>
                      <th>Workshop</th>
                      <th>Received</th>
                      <th>Dispatched</th>
                      <th>Returned</th>
                      <th>Current Available</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invItems.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="table-empty-cell">
                          No inventory stock records available.
                        </td>
                      </tr>
                    ) : (
                      invItems.map((item) => {
                        const p = typeof item.product === 'object' ? item.product : {};
                        const curr = item.currentStock || 0;
                        const status = curr <= 0 ? 'Out of Stock' : curr < 15 ? 'Low Stock' : 'In Stock';

                        return (
                          <tr key={item._id} className="table-row-hover">
                            <td>
                              <span className="code-badge">{p.productCode || 'PW--'}</span>
                            </td>
                            <td>
                              <div className="font-semibold text-slate-900">{p.name || 'Textile SKU'}</div>
                              <div className="text-xs text-slate-500">{p.category || 'Apparel'} • {p.color || ''}</div>
                            </td>
                            <td className="text-xs text-slate-600">{p.workshop || 'Karkhana 1'}</td>
                            <td className="font-medium text-slate-700">{item.totalReceived || item.totalSetsReceived || 0}</td>
                            <td className="font-medium text-indigo-600">{item.totalDispatched || item.totalSetsDispatched || 0}</td>
                            <td className="font-medium text-amber-600">{item.totalReturned || item.totalSetsReturned || 0}</td>
                            <td>
                              <span className={`stock-count-badge ${curr <= 0 ? 'stock-out' : curr < 15 ? 'stock-low' : 'stock-ok'}`}>
                                {curr} sets
                              </span>
                            </td>
                            <td>
                              <span className={`status-pill ${getStatusBadgeClass(status)}`}>{status}</span>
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
        )}

        {/* ── Tab 4: Receivables ── */}
        {activeTab === 'receivables' && (
          <div className="table-card">
            <div className="table-responsive">
              <table className="wms-data-table">
                <thead>
                  <tr>
                    <th>Client Code</th>
                    <th>Shop / Client Name</th>
                    <th>City</th>
                    <th>Phone</th>
                    <th>Total Billed</th>
                    <th>Total Paid</th>
                    <th>Current Outstanding</th>
                    <th>Credit Limit</th>
                    <th>Credit Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {outClients.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="table-empty-cell">
                        All wholesale client ledgers are fully settled.
                      </td>
                    </tr>
                  ) : (
                    outClients.map((c) => (
                      <tr key={c._id} className="table-row-hover">
                        <td>
                          <span className="code-badge">{c.clientCode}</span>
                        </td>
                        <td>
                          <div className="font-semibold text-slate-900">{c.shopName || c.name}</div>
                          <div className="text-xs text-slate-500">{c.name}</div>
                        </td>
                        <td>
                          <span className="city-pill">{c.city || 'India'}</span>
                        </td>
                        <td className="text-xs text-slate-600 font-mono">{c.phone}</td>
                        <td className="font-medium text-slate-800">{formatINR(c.totalPurchased || 0)}</td>
                        <td className="text-emerald-600 font-medium">{formatINR(c.totalPaid || 0)}</td>
                        <td>
                          <span className="font-bold text-amber-600">{formatINR(c.currentOutstanding || 0)}</span>
                        </td>
                        <td className="text-xs text-slate-500">{formatINR(c.creditLimit || 0)}</td>
                        <td>
                          <span className={`status-pill ${getStatusBadgeClass(c.creditScore)}`}>{c.creditScore}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Tab 5: Goods Returns ── */}
        {activeTab === 'returns' && (
          <div className="table-card">
            <div className="table-responsive">
              <table className="wms-data-table">
                <thead>
                  <tr>
                    <th>Return #</th>
                    <th>Client / Shop</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Reason</th>
                    <th>Restocked In</th>
                    <th>Notes</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {allReturns.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="table-empty-cell">
                        No goods return records on file.
                      </td>
                    </tr>
                  ) : (
                    allReturns.map((r) => {
                      const c = typeof r.client === 'object' ? r.client : {};
                      const item = r.items?.[0] || {};
                      const p = typeof item.product === 'object' ? item.product : {};

                      return (
                        <tr key={r._id} className="table-row-hover">
                          <td>
                            <span className="code-badge">{r.returnNumber}</span>
                          </td>
                          <td>
                            <div className="font-semibold text-slate-900">{c.shopName || c.name || 'Client'}</div>
                          </td>
                          <td>
                            <div className="font-medium text-slate-800">{p.name || 'Product'}</div>
                            <div className="text-xs text-slate-500">{p.productCode}</div>
                          </td>
                          <td className="font-bold text-rose-600">{item.quantitySets || 0} sets</td>
                          <td>
                            <span className={`reason-pill ${r.reason === 'Damage' ? 'reason-damage' : 'reason-leftovers'}`}>
                              {r.reason}
                            </span>
                          </td>
                          <td>
                            <span className="stored-pill">{r.storedIn}</span>
                          </td>
                          <td className="text-xs text-slate-500 max-w-xs truncate">{r.notes || '—'}</td>
                          <td className="text-xs text-slate-500 whitespace-nowrap">{formatDate(r.returnDate)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* ── Structured PDF Report Preview & Print Modal ── */}
      <PdfReportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        initialPeriod={period}
        allDispatches={allDispatches}
        allExpenses={allExpenses}
        allReturns={allReturns}
        inventoryItems={invItems}
        metrics={metrics}
      />

      {/* ════════════════════════════════════════════════════════════
          5. COMPREHENSIVE STYLES (Matching Report.png aesthetics)
      ════════════════════════════════════════════════════════════ */}
      <style jsx global>{`
        /* ── Page Layout ── */
        .report-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          color: var(--clr-text-primary);
          padding-bottom: 3rem;
        }

        /* ── Top Header ── */
        .report-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.5rem;
          padding-bottom: 1.25rem;
          border-bottom: 1.5px solid var(--clr-border);
        }

        .report-title-area {
          flex: 1;
          min-width: 280px;
        }

        .title-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .main-title {
          font-size: 2.1rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--clr-text-primary);
          margin: 0;
          line-height: 1.1;
        }

        .badge-bi {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.25rem 0.65rem;
          background: rgba(245, 158, 11, 0.1);
          color: #d97706;
          border: 1px solid rgba(245, 158, 11, 0.25);
          border-radius: 99px;
        }

        .main-description {
          font-size: 0.85rem;
          color: var(--clr-text-secondary);
          margin-top: 0.4rem;
          max-width: 580px;
          line-height: 1.5;
        }

        /* ── Top Right 2 Large Stat Cards (Report.png) ── */
        .header-stat-cards {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .h-stat-card {
          width: 200px;
          padding: 0.9rem 1.15rem;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 14px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.03);
          transition: transform 150ms ease, box-shadow 150ms ease;
          display: flex;
          flex-direction: column;
          gap: 0.3rem;
        }

        .h-stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.07);
        }

        .card-sales {
          border-top: 3.5px solid #10b981;
        }

        .card-expense {
          border-top: 3.5px solid #ef4444;
        }

        .h-stat-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .h-stat-title {
          font-size: 0.8rem;
          font-weight: 800;
          color: var(--clr-text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .h-stat-icon-wrap {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .icon-green {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        }

        .icon-red {
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        }

        .h-stat-value {
          font-size: 1.75rem;
          font-weight: 900;
          font-family: monospace;
          color: var(--clr-text-primary);
          line-height: 1.1;
        }

        .h-stat-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.72rem;
          color: var(--clr-text-muted);
          margin-top: 0.2rem;
        }

        .h-stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.2rem;
          font-size: 0.68rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .pill-green {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        }

        .pill-red {
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        }

        /* ── Filter & Actions Bar ── */
        .filter-actions-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
          padding: 0.75rem 1rem;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 14px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
        }

        .filter-left-group {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
          flex: 1;
        }

        .period-segmented-control {
          display: flex;
          align-items: center;
          background: var(--clr-bg-elevated);
          padding: 3px;
          border-radius: 10px;
          border: 1px solid var(--clr-border);
        }

        .period-btn {
          padding: 0.4rem 0.85rem;
          font-size: 0.8rem;
          font-weight: 700;
          border: none;
          background: none;
          color: var(--clr-text-secondary);
          border-radius: 7px;
          cursor: pointer;
          transition: all 140ms ease;
          font-family: inherit;
        }

        .period-btn:hover {
          color: var(--clr-text-primary);
        }

        .period-btn-active {
          background: var(--clr-bg-card) !important;
          color: var(--clr-accent) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .search-input-box {
          position: relative;
          display: flex;
          align-items: center;
          min-width: 240px;
          flex: 1;
          max-width: 380px;
        }

        .search-icon {
          position: absolute;
          left: 0.75rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .search-field {
          width: 100%;
          height: 38px;
          padding: 0 2rem 0 2.25rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 9px;
          font-size: 0.825rem;
          color: var(--clr-text-primary);
          outline: none;
          transition: border-color 150ms ease;
        }

        .search-field:focus {
          border-color: var(--clr-accent);
          background: var(--clr-bg-card);
        }

        .clear-search-btn {
          position: absolute;
          right: 0.6rem;
          background: none;
          border: none;
          color: var(--clr-text-muted);
          font-size: 0.75rem;
          cursor: pointer;
        }

        .filter-right-group {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
        }

        .date-picker-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .calendar-icon {
          position: absolute;
          left: 0.75rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .native-date-input {
          height: 38px;
          padding: 0 0.75rem 0 2.2rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 9px;
          color: var(--clr-text-primary);
          font-size: 0.825rem;
          outline: none;
          cursor: pointer;
        }

        .native-date-input:focus {
          border-color: var(--clr-accent);
        }

        .action-btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          height: 38px;
          padding: 0 0.9rem;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 9px;
          font-size: 0.825rem;
          font-weight: 700;
          color: var(--clr-text-primary);
          cursor: pointer;
          transition: all 140ms ease;
        }

        .action-btn-secondary:hover {
          background: var(--clr-bg-surface);
          border-color: var(--clr-accent);
          color: var(--clr-accent);
        }

        .action-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          height: 38px;
          padding: 0 1rem;
          background: var(--clr-accent);
          border: none;
          border-radius: 9px;
          font-size: 0.825rem;
          font-weight: 700;
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.25);
          transition: all 140ms ease;
        }

        .action-btn-primary:hover {
          background: var(--clr-accent-hover);
          transform: translateY(-1px);
        }

        /* ── Side-by-Side Charts Row (Report.png Center) ── */
        .charts-grid-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        @media (max-width: 1024px) {
          .charts-grid-row {
            grid-template-columns: 1fr;
          }
        }

        .chart-panel {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 16px;
          padding: 1.25rem 1.4rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
          display: flex;
          flex-direction: column;
          gap: 1rem;
          position: relative;
        }

        .chart-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .chart-label-prefix {
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--clr-text-muted);
          letter-spacing: 0.05em;
        }

        .chart-main-title {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin-top: 0.1rem;
          letter-spacing: -0.02em;
        }

        .chart-legend {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .legend-sales {
          color: #10b981;
        }

        .legend-expense {
          color: #ef4444;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .dot-green {
          background: #10b981;
          box-shadow: 0 0 6px rgba(16, 185, 129, 0.4);
        }

        .dot-red {
          background: #ef4444;
          box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
        }

        .rank-legend-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--clr-accent);
          background: rgba(79, 70, 229, 0.08);
          padding: 3px 8px;
          border-radius: 6px;
        }

        /* ── SVG Trend Chart ── */
        .svg-chart-container {
          position: relative;
          width: 100%;
          height: 210px;
        }

        .trend-svg {
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .svg-axis-label {
          font-size: 10px;
          font-weight: 800;
          fill: var(--clr-text-muted);
          font-family: monospace;
        }

        .svg-grid-line {
          stroke: var(--clr-border);
          stroke-dasharray: 4 4;
          stroke-width: 1;
        }

        .svg-tick-label {
          font-size: 9.5px;
          font-family: monospace;
          fill: var(--clr-text-muted);
          font-weight: 600;
        }

        .svg-x-label {
          font-size: 10px;
          font-weight: 600;
          fill: var(--clr-text-secondary);
          transition: all 140ms ease;
        }

        .svg-x-active {
          fill: var(--clr-accent);
          font-weight: 800;
          font-size: 11px;
        }

        .chart-dot {
          cursor: pointer;
          transition: r 140ms ease;
        }

        .chart-tooltip {
          position: absolute;
          top: 15px;
          background: rgba(15, 23, 42, 0.92);
          backdrop-filter: blur(8px);
          color: #ffffff;
          padding: 0.55rem 0.85rem;
          border-radius: 9px;
          font-size: 0.75rem;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
          pointer-events: none;
          z-index: 10;
          min-width: 155px;
          transform: translateX(-50%);
          animation: fadeIn 120ms ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translate(-50%, -4px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }

        .tooltip-date {
          font-size: 0.68rem;
          color: #94a3b8;
          margin-bottom: 0.25rem;
          font-weight: 700;
          text-transform: uppercase;
        }

        .tooltip-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.75rem;
          margin-bottom: 2px;
        }

        /* ── Product Ranking Horizontal Bars ── */
        .ranking-chart-body {
          min-height: 210px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .ranking-bars-list {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .ranking-bar-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .bar-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.8rem;
        }

        .product-identity {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          overflow: hidden;
          max-width: 68%;
        }

        .rank-badge {
          font-size: 0.68rem;
          font-weight: 900;
          padding: 1px 6px;
          border-radius: 5px;
          font-family: monospace;
          white-space: nowrap;
        }

        .rank-gold {
          background: #fef3c7;
          color: #b45309;
          border: 1px solid #fde68a;
        }

        .rank-silver {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid #e2e8f0;
        }

        .rank-bronze {
          background: #ffedd5;
          color: #c2410c;
          border: 1px solid #fed7aa;
        }

        .rank-standard {
          background: rgba(79, 70, 229, 0.08);
          color: var(--clr-accent);
        }

        .product-title {
          font-weight: 700;
          color: var(--clr-text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sku-tag {
          font-size: 0.68rem;
          font-family: monospace;
          background: var(--clr-bg-elevated);
          padding: 1px 4px;
          border-radius: 4px;
          color: var(--clr-text-muted);
        }

        .product-numbers {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 0.8rem;
          white-space: nowrap;
        }

        .sets-count {
          font-weight: 800;
          color: var(--clr-text-primary);
        }

        .revenue-num {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          font-family: monospace;
        }

        .bar-track {
          height: 10px;
          background: var(--clr-bg-elevated);
          border-radius: 99px;
          overflow: hidden;
          border: 1px solid var(--clr-border);
        }

        .bar-fill {
          height: 100%;
          border-radius: 99px;
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .bar-fill-1 {
          background: linear-gradient(90deg, #f59e0b, #d97706);
        }

        .bar-fill-2 {
          background: linear-gradient(90deg, #6366f1, #4f46e5);
        }

        .bar-fill-3 {
          background: linear-gradient(90deg, #06b6d4, #0891b2);
        }

        .bar-fill-4 {
          background: linear-gradient(90deg, #10b981, #059669);
        }

        .chart-bottom-caption {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.75rem;
          border-top: 1px solid var(--clr-border);
          font-size: 0.75rem;
          color: var(--clr-text-muted);
        }

        .caption-time {
          font-weight: 600;
          font-style: italic;
        }

        .caption-stat {
          color: var(--clr-text-secondary);
        }

        /* ── Details Section (Report.png Bottom) ── */
        .details-section {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          margin-top: 0.5rem;
        }

        .details-header-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
          border-bottom: 2px solid var(--clr-border);
          padding-bottom: 0.75rem;
        }

        .details-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin: 0;
        }

        .details-sub {
          font-size: 0.78rem;
          color: var(--clr-text-secondary);
          margin-top: 0.2rem;
        }

        .details-tabs-nav {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          background: var(--clr-bg-elevated);
          padding: 3px;
          border-radius: 12px;
          border: 1.5px solid var(--clr-border);
          overflow-x: auto;
          max-width: 100%;
        }

        .details-tab-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.45rem 0.85rem;
          background: none;
          border: none;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
          cursor: pointer;
          white-space: nowrap;
          transition: all 140ms ease;
          font-family: inherit;
        }

        .details-tab-btn:hover {
          color: var(--clr-text-primary);
        }

        .tab-btn-active {
          background: var(--clr-bg-card) !important;
          color: var(--clr-accent) !important;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .count-chip {
          font-size: 0.68rem;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 99px;
          background: rgba(79, 70, 229, 0.1);
          color: var(--clr-accent);
        }

        /* ── Tables ── */
        .table-card {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
        }

        .table-responsive {
          width: 100%;
          overflow-x: auto;
        }

        .wms-data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.825rem;
        }

        .wms-data-table thead th {
          background: var(--clr-bg-elevated);
          padding: 0.8rem 1rem;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-text-secondary);
          border-bottom: 1.5px solid var(--clr-border);
          text-align: left;
          white-space: nowrap;
        }

        .wms-data-table tbody td {
          padding: 0.8rem 1rem;
          border-bottom: 1px solid var(--clr-border);
          vertical-align: middle;
        }

        .table-row-hover:hover {
          background: var(--clr-bg-elevated);
        }

        .table-row-hover:last-child td {
          border-bottom: none;
        }

        .table-empty-cell {
          text-align: center;
          padding: 3rem 1rem !important;
          color: var(--clr-text-muted);
          font-size: 0.85rem;
        }

        /* ── Badges & Pills ── */
        .code-badge {
          font-family: monospace;
          font-size: 0.72rem;
          font-weight: 800;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 7px;
          border-radius: 5px;
          white-space: nowrap;
        }

        .city-pill {
          font-size: 0.72rem;
          font-weight: 600;
          background: var(--clr-bg-elevated);
          padding: 2px 7px;
          border-radius: 4px;
          color: var(--clr-text-secondary);
        }

        .status-pill {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 6px;
          white-space: nowrap;
        }

        .pill-success {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        }

        .pill-info {
          background: rgba(99, 102, 241, 0.12);
          color: #6366f1;
        }

        .pill-warning {
          background: rgba(245, 158, 11, 0.12);
          color: #d97706;
        }

        .pill-danger {
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        }

        .pill-default {
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
        }

        .category-badge {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--clr-accent);
          background: rgba(79, 70, 229, 0.08);
          padding: 2px 8px;
          border-radius: 5px;
        }

        .stock-count-badge {
          display: inline-block;
          font-weight: 800;
          font-family: monospace;
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 0.78rem;
        }

        .stock-ok {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }

        .stock-low {
          background: rgba(245, 158, 11, 0.1);
          color: #d97706;
        }

        .stock-out {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .reason-pill {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 5px;
        }

        .reason-damage {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
        }

        .reason-leftovers {
          background: rgba(6, 182, 212, 0.1);
          color: #0891b2;
        }

        .stored-pill {
          font-size: 0.72rem;
          font-weight: 600;
          background: var(--clr-bg-elevated);
          padding: 2px 6px;
          border-radius: 4px;
        }

        /* ── Inventory & Expense Layouts ── */
        .inventory-panel-layout,
        .expenses-panel-layout {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .inv-kpi-row {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1rem;
        }

        .inv-kpi-box {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 12px;
          padding: 0.9rem 1.1rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .kpi-label {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          font-weight: 700;
          text-transform: uppercase;
        }

        .kpi-value {
          font-size: 1.35rem;
          font-weight: 900;
          font-family: monospace;
          color: var(--clr-text-primary);
        }

        .expense-category-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
          gap: 0.85rem;
        }

        .category-kpi-card {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          padding: 0.75rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .cat-name {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .cat-amt {
          font-size: 1.15rem;
          font-weight: 900;
          font-family: monospace;
          color: #ef4444;
        }

        /* ── Print Styles for PDF Report (Report.png PDF Export) ── */
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }

          .filter-actions-bar,
          .details-tabs-nav,
          aside,
          nav {
            display: none !important;
          }

          .report-container {
            padding: 0 !important;
          }

          .chart-panel,
          .table-card {
            border: 1px solid #cccccc !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
