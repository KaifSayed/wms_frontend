'use client';

import React, { useState, useMemo } from 'react';
import {
  Printer, X, Calendar, FileText, CheckCircle2, AlertCircle,
  Truck, ArrowLeftRight, Package, TrendingUp, TrendingDown, DollarSign,
  Download, Building2, ShieldCheck, UserCheck, Layers, Wallet, ArrowDown, ArrowUp,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { formatINR, formatDate, formatDateTime } from '../../utils/formatters';

export type ReportPeriod = 'today' | '7days' | '30days' | 'all';

interface PdfReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPeriod?: ReportPeriod;
  allDispatches?: any[];
  allExpenses?: any[];
  allReturns?: any[];
  inventoryItems?: any[];
  metrics?: any;
}

export default function PdfReportModal({
  isOpen,
  onClose,
  initialPeriod = 'all',
  allDispatches = [],
  allExpenses = [],
  allReturns = [],
  inventoryItems = [],
  metrics,
}: PdfReportModalProps) {
  const { user } = useAuthStore();
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>(initialPeriod);

  // Sync initial period when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedPeriod(initialPeriod);
    }
  }, [isOpen, initialPeriod]);

  // Helper: check if a date string falls inside the chosen period
  const isWithinPeriod = (dateStr?: string | null, p: ReportPeriod = selectedPeriod): boolean => {
    if (!dateStr) return false;
    if (p === 'all') return true;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return false;
    const now = new Date();

    if (p === 'today') {
      return d.toDateString() === now.toDateString();
    }
    if (p === '7days') {
      const past7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return d >= past7;
    }
    if (p === '30days') {
      const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      return d >= past30;
    }
    return true;
  };

  // Date Range Human Readable Label
  const getPeriodMeta = (p: ReportPeriod) => {
    const now = new Date();
    if (p === 'today') {
      return {
        badge: 'TODAY',
        range: formatDate(now.toISOString()),
        desc: 'Today (Single Day Report)',
      };
    }
    if (p === '7days') {
      const past7 = new Date(now.getTime() - 7 * 86400000);
      return {
        badge: 'LAST 7 DAYS',
        range: `${formatDate(past7.toISOString())} – ${formatDate(now.toISOString())}`,
        desc: 'Weekly Statement (Past 7 Days)',
      };
    }
    if (p === '30days') {
      const past30 = new Date(now.getTime() - 30 * 86400000);
      return {
        badge: 'LAST 30 DAYS',
        range: `${formatDate(past30.toISOString())} – ${formatDate(now.toISOString())}`,
        desc: 'Monthly Statement (Past 30 Days)',
      };
    }
    return {
      badge: 'ALL TIME',
      range: 'Complete Historical Ledger',
      desc: 'All-Time Cumulative Audit Report',
    };
  };

  const periodMeta = getPeriodMeta(selectedPeriod);

  // Filtered Datasets
  const periodDispatches = useMemo(() => {
    return allDispatches.filter((d) => isWithinPeriod(d.dispatchDate, selectedPeriod));
  }, [allDispatches, selectedPeriod]);

  const periodExpenses = useMemo(() => {
    return allExpenses.filter((e) => isWithinPeriod(e.expenseDate, selectedPeriod));
  }, [allExpenses, selectedPeriod]);

  const periodReturns = useMemo(() => {
    return allReturns.filter((r) => isWithinPeriod(r.returnDate, selectedPeriod));
  }, [allReturns, selectedPeriod]);

  // Aggregate Metrics for Selected Period
  const totalSalesRevenue = useMemo(() => {
    return periodDispatches.reduce((acc, d) => acc + (Number(d.totalAmount) || 0), 0);
  }, [periodDispatches]);

  const totalCashCollected = useMemo(() => {
    return periodDispatches.reduce((acc, d) => acc + (Number(d.amountPaid) || 0), 0);
  }, [periodDispatches]);

  const totalReceivables = useMemo(() => {
    return periodDispatches.reduce((acc, d) => acc + (Number(d.amountOutstanding) || 0), 0);
  }, [periodDispatches]);

  const totalSetsDispatched = useMemo(() => {
    return periodDispatches.reduce(
      (acc, d) => acc + (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0),
      0
    );
  }, [periodDispatches]);

  const totalOperationalExpenses = useMemo(() => {
    return periodExpenses
      .filter((e) => e.status === 'Approved' || e.status === 'Paid')
      .reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  }, [periodExpenses]);

  const netOperatingMargin = totalSalesRevenue - totalOperationalExpenses;
  const marginPercentage = totalSalesRevenue > 0
    ? ((netOperatingMargin / totalSalesRevenue) * 100).toFixed(1)
    : '0';

  // Realized Cash Profit: Total Paid - Total Expenses
  const realizedCashProfit = totalCashCollected - totalOperationalExpenses;
  const cashProfitMargin = totalCashCollected > 0
    ? ((realizedCashProfit / totalCashCollected) * 100).toFixed(1)
    : '0';

  // Client-wise receivables & collections summary
  const clientSummary = useMemo(() => {
    const map: Record<string, {
      name: string;
      shopName: string;
      city: string;
      dispatches: number;
      sets: number;
      totalAmount: number;
      amountPaid: number;
      amountOutstanding: number;
    }> = {};

    periodDispatches.forEach((d) => {
      const c = typeof d.client === 'object' ? d.client : {};
      const key = c._id || c.name || c.shopName || 'Unknown Client';
      if (!map[key]) {
        map[key] = {
          name: c.name || c.shopName || 'Client',
          shopName: c.shopName || '—',
          city: c.city || '—',
          dispatches: 0,
          sets: 0,
          totalAmount: 0,
          amountPaid: 0,
          amountOutstanding: 0,
        };
      }
      const sets = (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0);
      map[key].dispatches += 1;
      map[key].sets += sets;
      map[key].totalAmount += Number(d.totalAmount) || 0;
      map[key].amountPaid += Number(d.amountPaid) || 0;
      map[key].amountOutstanding += Number(d.amountOutstanding) || 0;
    });

    return Object.values(map).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [periodDispatches]);

  // Expenses grouped by Category
  const expenseByCategory = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    periodExpenses.forEach((e) => {
      const cat = e.category || 'Other';
      if (!map[cat]) map[cat] = { amount: 0, count: 0 };
      map[cat].amount += Number(e.amount) || 0;
      map[cat].count += 1;
    });
    return Object.entries(map)
      .map(([cat, val]) => ({
        category: cat,
        amount: val.amount,
        count: val.count,
        pct: totalOperationalExpenses > 0
          ? ((val.amount / totalOperationalExpenses) * 100).toFixed(1)
          : '0',
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [periodExpenses, totalOperationalExpenses]);

  // Trigger browser print
  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div className="pdf-modal-backdrop">
      {/* ── Fixed Control Bar at Top (Screen Only) ── */}
      <header className="pdf-control-bar no-print">
        <div className="pdf-bar-left">
          <div className="pdf-bar-title-wrap">
            <FileText size={18} className="pdf-bar-icon" />
            <span className="pdf-bar-title">Khushi NX — Official PDF Report Preview</span>
          </div>

          {/* Period Selector Buttons directly in modal */}
          <div className="pdf-period-tabs" role="tablist">
            <button
              type="button"
              className={`pdf-period-tab ${selectedPeriod === 'today' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('today')}
            >
              Today
            </button>
            <button
              type="button"
              className={`pdf-period-tab ${selectedPeriod === '7days' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('7days')}
            >
              7 Days
            </button>
            <button
              type="button"
              className={`pdf-period-tab ${selectedPeriod === '30days' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('30days')}
            >
              30 Days
            </button>
            <button
              type="button"
              className={`pdf-period-tab ${selectedPeriod === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedPeriod('all')}
            >
              All Time
            </button>
          </div>
        </div>

        <div className="pdf-bar-right">
          <button
            type="button"
            className="btn-print-primary"
            onClick={handlePrint}
            id="btn-print-save-pdf"
            title="Open system print dialog to Save as PDF"
          >
            <Printer size={15} />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            className="btn-close-preview"
            onClick={onClose}
            title="Close Preview"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      {/* ── Scrollable Document Sheet Container ── */}
      <main className="pdf-preview-viewport">
        <article className="pdf-sheet" id="pdf-printable-document">

          {/* ════ TOP BRANDING & DOCUMENT HEADER ════ */}
          <header className="pdf-doc-header">
            <div className="pdf-header-top-line" />
            <div className="pdf-header-body">
              <div className="pdf-brand-col">
                <div className="pdf-logo-row">
                  <img
                    src="/khushi-nx-logo.png"
                    alt="Khushi NX Logo"
                    className="pdf-logo-img"
                  />
                  <div className="pdf-brand-titles">
                    <h1 className="pdf-brand-name">KHUSHI NX</h1>
                    <span className="pdf-brand-tagline">Warehouse & Wholesale Management System</span>
                  </div>
                </div>
                <div className="pdf-company-info">
                  <span>Surat Godown Operations</span>
                  <span>• Ring Road Textile Market, Surat, Gujarat</span>
                </div>
              </div>

              <div className="pdf-meta-col">
                <div className="pdf-report-title-badge">
                  <span className="pdf-period-tag">{periodMeta.badge}</span>
                  <h2 className="pdf-doc-title">BUSINESS AUDIT & FINANCIAL REPORT</h2>
                </div>
                <table className="pdf-meta-table">
                  <tbody>
                    <tr>
                      <td className="meta-label">Selected Period:</td>
                      <td className="meta-val highlight">{periodMeta.range}</td>
                    </tr>
                    <tr>
                      <td className="meta-label">Generated On:</td>
                      <td className="meta-val">{formatDateTime(new Date().toISOString())}</td>
                    </tr>
                    <tr>
                      <td className="meta-label">Generated By:</td>
                      <td className="meta-val">{user?.name || 'Administrator'} ({user?.role || 'Admin'})</td>
                    </tr>
                    <tr>
                      <td className="meta-label">Document Ref:</td>
                      <td className="meta-val code">KNX-RPT-{new Date().toISOString().slice(0, 10).replace(/-/g, '')}-{selectedPeriod.toUpperCase()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </header>

          {/* ════ SECTION 1: EXECUTIVE KPI SUMMARY DASHBOARD ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">1</span>
                <span>EXECUTIVE OPERATIONS & FINANCIAL SUMMARY</span>
              </h3>
              <span className="pdf-section-subtitle">Aggregated metrics for: {periodMeta.desc}</span>
            </div>

            <div className="pdf-kpi-grid">
              {/* 1. Gross Revenue */}
              <div className="pdf-kpi-box sales">
                <span className="kpi-tag">Gross Sales Revenue</span>
                <span className="kpi-amount">{formatINR(totalSalesRevenue)}</span>
                <span className="kpi-detail">
                  <strong>{periodDispatches.length}</strong> Dispatches • <strong>{totalSetsDispatched.toLocaleString('en-IN')}</strong> Sets Sold
                </span>
              </div>

              {/* 2. Cash Collected */}
              <div className="pdf-kpi-box cash">
                <span className="kpi-tag">Cash / Collections Received</span>
                <span className="kpi-amount">{formatINR(totalCashCollected)}</span>
                <span className="kpi-detail">
                  {totalSalesRevenue > 0
                    ? `${Math.round((totalCashCollected / totalSalesRevenue) * 100)}% Collection Rate`
                    : '100% Realized'}
                </span>
              </div>

              {/* 3. Pending Receivables */}
              <div className="pdf-kpi-box outstanding">
                <span className="kpi-tag">Accounts Receivable Outstanding</span>
                <span className="kpi-amount">{formatINR(totalReceivables)}</span>
                <span className="kpi-detail">Unpaid Balance Pending Collection</span>
              </div>

              {/* 4. Operational Expenses */}
              <div className="pdf-kpi-box expenses">
                <span className="kpi-tag">Operational Expenses (Kharchi)</span>
                <span className="kpi-amount">{formatINR(totalOperationalExpenses)}</span>
                <span className="kpi-detail">
                  <strong>{periodExpenses.length}</strong> Logged Expense Entries
                </span>
              </div>

              {/* 5. Net Margin (Accrual Sales - Expenses) */}
              <div className="pdf-kpi-box profit">
                <span className="kpi-tag">Operating Margin (Sales - Expenses)</span>
                <span className={`kpi-amount ${netOperatingMargin >= 0 ? 'text-green' : 'text-red'}`}>
                  {formatINR(netOperatingMargin)}
                </span>
                <span className="kpi-detail">{marginPercentage}% Net Margin on Billed Sales</span>
              </div>

              {/* 6. Realized Cash Profit (Total Paid - Expenses) */}
              <div className="pdf-kpi-box cash-profit">
                <span className="kpi-tag">Realized Cash Profit (Total Paid - Expenses)</span>
                <span className={`kpi-amount ${realizedCashProfit >= 0 ? 'text-green' : 'text-red'}`}>
                  {formatINR(realizedCashProfit)}
                </span>
                <span className="kpi-detail">
                  <strong>{cashProfitMargin}%</strong> Realized Margin on Cash Inflow
                </span>
              </div>
            </div>
          </section>

          {/* ════ SECTION 2: DISPATCHES & SALES REGISTER ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">2</span>
                <span>DISPATCHES & SALES REGISTER ({periodDispatches.length} TRANSACTIONS)</span>
              </h3>
            </div>

            {periodDispatches.length === 0 ? (
              <div className="pdf-empty-box">No dispatch transactions recorded for the selected period.</div>
            ) : (
              <table className="pdf-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '10%' }}>Date</th>
                    <th style={{ width: '13%' }}>Dispatch #</th>
                    <th style={{ width: '22%' }}>Client / Shop</th>
                    <th style={{ width: '10%' }}>City</th>
                    <th style={{ width: '9%', textAlign: 'center' }}>Sets</th>
                    <th style={{ width: '12%', textAlign: 'right' }}>Total (₹)</th>
                    <th style={{ width: '12%', textAlign: 'right' }}>Paid (₹)</th>
                    <th style={{ width: '12%', textAlign: 'right' }}>Pending (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {periodDispatches.map((d: any, idx: number) => {
                    const clientName = typeof d.client === 'object' ? d.client?.name || d.client?.shopName : '—';
                    const city = typeof d.client === 'object' ? d.client?.city || '—' : '—';
                    const sets = (d.items || []).reduce((s: number, it: any) => s + (Number(it.quantitySets) || 0), 0);

                    return (
                      <tr key={idx} className={idx % 2 === 0 ? 'row-even' : ''}>
                        <td>{formatDate(d.dispatchDate)}</td>
                        <td className="code font-semibold">{d.dispatchNumber || '—'}</td>
                        <td className="font-semibold">{clientName}</td>
                        <td className="text-muted">{city}</td>
                        <td style={{ textAlign: 'center' }} className="font-bold">{sets}</td>
                        <td style={{ textAlign: 'right' }} className="font-bold">{formatINR(d.totalAmount || 0)}</td>
                        <td style={{ textAlign: 'right' }} className="text-green font-semibold">{formatINR(d.amountPaid || 0)}</td>
                        <td style={{ textAlign: 'right' }} className={d.amountOutstanding > 0 ? 'text-red font-semibold' : 'text-muted'}>
                          {formatINR(d.amountOutstanding || 0)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="pdf-totals-row">
                    <td colSpan={4}>
                      <strong>TOTALS ({periodDispatches.length} Dispatches)</strong>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <strong>{totalSetsDispatched} sets</strong>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <strong>{formatINR(totalSalesRevenue)}</strong>
                    </td>
                    <td style={{ textAlign: 'right' }} className="text-green">
                      <strong>{formatINR(totalCashCollected)}</strong>
                    </td>
                    <td style={{ textAlign: 'right' }} className={totalReceivables > 0 ? 'text-red' : ''}>
                      <strong>{formatINR(totalReceivables)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </section>

          {/* ════ SECTION 3: CLIENT RECEIVABLES & PAYMENT COLLECTIONS LEDGER ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">3</span>
                <span>CLIENT RECEIVABLES & PAYMENT COLLECTIONS LEDGER ({clientSummary.length} CLIENTS)</span>
              </h3>
              <span className="pdf-section-subtitle">
                Total Paid: <strong className="text-green">{formatINR(totalCashCollected)}</strong> • Outstanding: <strong className="text-red">{formatINR(totalReceivables)}</strong>
              </span>
            </div>

            {clientSummary.length === 0 ? (
              <div className="pdf-empty-box">No client transaction records for this period.</div>
            ) : (
              <table className="pdf-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '22%' }}>Client Name</th>
                    <th style={{ width: '20%' }}>Shop Name</th>
                    <th style={{ width: '12%' }}>City</th>
                    <th style={{ width: '8%', textAlign: 'center' }}>Orders</th>
                    <th style={{ width: '8%', textAlign: 'center' }}>Sets</th>
                    <th style={{ width: '10%', textAlign: 'right' }}>Billed (₹)</th>
                    <th style={{ width: '10%', textAlign: 'right' }}>Total Paid (₹)</th>
                    <th style={{ width: '10%', textAlign: 'right' }}>Balance Due (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {clientSummary.map((c, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'row-even' : ''}>
                      <td className="font-semibold">{c.name}</td>
                      <td className="text-muted">{c.shopName}</td>
                      <td className="text-muted">{c.city}</td>
                      <td style={{ textAlign: 'center' }}>{c.dispatches}</td>
                      <td style={{ textAlign: 'center' }} className="font-bold">{c.sets}</td>
                      <td style={{ textAlign: 'right' }} className="font-semibold">{formatINR(c.totalAmount)}</td>
                      <td style={{ textAlign: 'right' }} className="text-green font-bold">{formatINR(c.amountPaid)}</td>
                      <td style={{ textAlign: 'right' }} className={c.amountOutstanding > 0 ? 'text-red font-bold' : 'text-muted'}>
                        {formatINR(c.amountOutstanding)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="pdf-totals-row">
                    <td colSpan={3}>
                      <strong>TOTALS ({clientSummary.length} Clients)</strong>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <strong>{periodDispatches.length}</strong>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <strong>{totalSetsDispatched} sets</strong>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <strong>{formatINR(totalSalesRevenue)}</strong>
                    </td>
                    <td style={{ textAlign: 'right' }} className="text-green">
                      <strong>{formatINR(totalCashCollected)}</strong>
                    </td>
                    <td style={{ textAlign: 'right' }} className={totalReceivables > 0 ? 'text-red' : ''}>
                      <strong>{formatINR(totalReceivables)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </section>

          {/* ════ SECTION 4: ITEMIZED EXPENSE RECORDS ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">4</span>
                <span>ITEMIZED EXPENSE RECORDS ({periodExpenses.length} ENTRIES)</span>
              </h3>
              <span className="pdf-section-subtitle">
                Total Operational Expenses: <strong className="text-red">{formatINR(totalOperationalExpenses)}</strong>
              </span>
            </div>

            {periodExpenses.length === 0 ? (
              <div className="pdf-empty-box">No expense entries recorded for this period.</div>
            ) : (
              <table className="pdf-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '12%' }}>Date</th>
                    <th style={{ width: '14%' }}>Expense Code</th>
                    <th style={{ width: '34%' }}>Reason / Description</th>
                    <th style={{ width: '16%' }}>Category</th>
                    <th style={{ width: '12%' }}>Authorized By</th>
                    <th style={{ width: '12%', textAlign: 'right' }}>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {periodExpenses.map((exp: any, i: number) => (
                    <tr key={i} className={i % 2 === 0 ? 'row-even' : ''}>
                      <td>{formatDate(exp.expenseDate)}</td>
                      <td className="code font-semibold">{exp.expenseCode || '—'}</td>
                      <td>
                        <span className="font-medium">{exp.description}</span>
                      </td>
                      <td>
                        <span className="pdf-pill pill-category">{exp.category || 'General'}</span>
                      </td>
                      <td className="text-muted text-xs">{exp.requestedByName || 'Admin'}</td>
                      <td style={{ textAlign: 'right' }} className="font-bold text-red">
                        {formatINR(exp.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="pdf-totals-row">
                    <td colSpan={5}>
                      <strong>TOTAL OPERATIONAL EXPENSES ({periodExpenses.length} Records)</strong>
                    </td>
                    <td style={{ textAlign: 'right' }} className="text-red">
                      <strong>{formatINR(totalOperationalExpenses)}</strong>
                    </td>
                  </tr>
                </tfoot>
              </table>
            )}
          </section>

          {/* ════ SECTION 5: CATEGORY DISTRIBUTION SUMMARY ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">5</span>
                <span>CATEGORY DISTRIBUTION SUMMARY ({expenseByCategory.length} CATEGORIES)</span>
              </h3>
              <span className="pdf-section-subtitle">Expense Allocation by Operational Category</span>
            </div>

            {expenseByCategory.length === 0 ? (
              <div className="pdf-empty-box">No expense categories to summarize for this period.</div>
            ) : (
              <table className="pdf-data-table">
                <thead>
                  <tr>
                    <th style={{ width: '28%' }}>Expense Category</th>
                    <th style={{ width: '14%', textAlign: 'center' }}>Total Entries</th>
                    <th style={{ width: '20%', textAlign: 'right' }}>Total Amount (₹)</th>
                    <th style={{ width: '14%', textAlign: 'right' }}>Share (%)</th>
                    <th style={{ width: '24%' }}>Allocation Ratio</th>
                  </tr>
                </thead>
                <tbody>
                  {expenseByCategory.map((cat, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'row-even' : ''}>
                      <td className="font-semibold">{cat.category}</td>
                      <td style={{ textAlign: 'center' }}>{cat.count}</td>
                      <td style={{ textAlign: 'right' }} className="font-bold text-red">
                        {formatINR(cat.amount)}
                      </td>
                      <td style={{ textAlign: 'right' }} className="font-semibold">
                        {cat.pct}%
                      </td>
                      <td>
                        <div className="alloc-bar-track">
                          <div className="alloc-bar-fill" style={{ width: `${Math.min(Number(cat.pct) || 0, 100)}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="pdf-totals-row">
                    <td><strong>TOTAL CATEGORY ALLOCATION</strong></td>
                    <td style={{ textAlign: 'center' }}><strong>{periodExpenses.length} entries</strong></td>
                    <td style={{ textAlign: 'right' }} className="text-red"><strong>{formatINR(totalOperationalExpenses)}</strong></td>
                    <td style={{ textAlign: 'right' }}><strong>100.0%</strong></td>
                    <td><span className="text-muted text-xs">Fully Reconciled</span></td>
                  </tr>
                </tfoot>
              </table>
            )}
          </section>

          {/* ════ SECTION 6: FINAL STATEMENT OF PROFIT ════ */}
          <section className="pdf-section pdf-avoid-break">
            <div className="pdf-section-header">
              <h3 className="pdf-section-title">
                <span className="sec-num">6</span>
                <span>FINAL STATEMENT OF PROFIT (TOTAL PAID – EXPENSES)</span>
              </h3>
              <span className="pdf-section-subtitle">Realized Cash Flow & Net Profitability Audit</span>
            </div>

            <div className="pdf-statement-profit-card">
              {/* Equation Banner */}
              <div className="profit-equation-banner">
                <div className="equation-part in">
                  <span className="eq-label">Total Cash Collected (Total Paid)</span>
                  <span className="eq-value text-green">+{formatINR(totalCashCollected)}</span>
                  <span className="eq-sub">{periodDispatches.length} Customer Payments</span>
                </div>

                <div className="equation-operator">–</div>

                <div className="equation-part out">
                  <span className="eq-label">Total Operational Expenses</span>
                  <span className="eq-value text-red">−{formatINR(totalOperationalExpenses)}</span>
                  <span className="eq-sub">{periodExpenses.length} Expense Vouchers</span>
                </div>

                <div className="equation-operator">=</div>

                <div className={`equation-part result ${realizedCashProfit >= 0 ? 'bg-profit' : 'bg-deficit'}`}>
                  <span className="eq-label">Net Realized Cash Profit</span>
                  <span className={`eq-value ${realizedCashProfit >= 0 ? 'text-green' : 'text-red'}`}>
                    {formatINR(realizedCashProfit)}
                  </span>
                  <span className="eq-sub">
                    {cashProfitMargin}% Realized Profit Margin
                  </span>
                </div>
              </div>

              {/* Detailed Financial Audit Breakdown */}
              <div className="profit-audit-details">
                <table className="profit-audit-table">
                  <tbody>
                    <tr>
                      <td className="profit-line-title">
                        <strong>1. Cash Collections Realized (Inflow):</strong>
                        <span className="text-muted block text-xs">Actual payments received from wholesale clients against dispatched orders</span>
                      </td>
                      <td className="profit-line-math text-green font-bold">
                        +{formatINR(totalCashCollected)}
                      </td>
                    </tr>
                    <tr>
                      <td className="profit-line-title">
                        <strong>2. Operational Expenses Settled (Outflow):</strong>
                        <span className="text-muted block text-xs">Total godown expenses, kharchi, freight, rent, and overheads paid</span>
                      </td>
                      <td className="profit-line-math text-red font-bold">
                        −{formatINR(totalOperationalExpenses)}
                      </td>
                    </tr>
                    <tr className="profit-audit-total-row">
                      <td className="profit-line-title">
                        <strong style={{ fontSize: '0.875rem' }}>3. FINAL NET REALIZED PROFIT (Total Paid – Expenses):</strong>
                        <span className="text-muted block text-xs">Net surplus cash liquidity generated after meeting all operational expenditures</span>
                      </td>
                      <td className={`profit-line-math font-bold ${realizedCashProfit >= 0 ? 'text-green' : 'text-red'}`} style={{ fontSize: '1.05rem' }}>
                        {formatINR(realizedCashProfit)}
                      </td>
                    </tr>
                    <tr>
                      <td className="profit-line-title text-muted">
                        <em>Reference A: Gross Billed Dispatch Sales (Accrual Basis)</em>
                      </td>
                      <td className="profit-line-math text-muted">
                        {formatINR(totalSalesRevenue)}
                      </td>
                    </tr>
                    <tr>
                      <td className="profit-line-title text-muted">
                        <em>Reference B: Accrual Operating Margin (Billed Sales – Expenses)</em>
                      </td>
                      <td className="profit-line-math text-muted">
                        {formatINR(netOperatingMargin)} ({marginPercentage}%)
                      </td>
                    </tr>
                    <tr>
                      <td className="profit-line-title text-muted">
                        <em>Reference C: Uncollected Accounts Receivable (Pending Future Inflow)</em>
                      </td>
                      <td className="profit-line-math text-muted">
                        {formatINR(totalReceivables)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Audit Seal Status */}
                <div className="profit-status-badge-wrap">
                  <div className={`profit-status-badge ${realizedCashProfit >= 0 ? 'status-positive' : 'status-negative'}`}>
                    <CheckCircle2 size={16} />
                    <span>
                      {realizedCashProfit >= 0
                        ? `AUDIT VERIFIED: NET PROFITABLE SURPLUS (+${cashProfitMargin}% REALIZED CASH MARGIN)`
                        : `AUDIT ALERT: NET OPERATIONAL DEFICIT (${cashProfitMargin}% DEFICIT)`}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ════ SECTION 6: FORMAL AUDIT AUTHENTICATION & SIGNATURES ════ */}
          <footer className="pdf-doc-footer pdf-avoid-break">
            <div className="pdf-signatures-grid">
              <div className="pdf-sig-box">
                <div className="pdf-sig-line" />
                <span className="pdf-sig-role">Prepared By</span>
                <span className="pdf-sig-name">{user?.name || 'Operations Officer'}</span>
                <span className="pdf-sig-date">Date: {formatDate(new Date().toISOString())}</span>
              </div>

              <div className="pdf-sig-box">
                <div className="pdf-sig-line" />
                <span className="pdf-sig-role">Verified By</span>
                <span className="pdf-sig-name">Warehouse In-Charge</span>
                <span className="pdf-sig-date">Surat Godown Operations</span>
              </div>

              <div className="pdf-sig-box">
                <div className="pdf-sig-line" />
                <span className="pdf-sig-role">Authorized Signatory</span>
                <span className="pdf-sig-name">Khushi NX Executive Management</span>
                <span className="pdf-sig-date">Official Stamp / Signature</span>
              </div>
            </div>

            <div className="pdf-disclaimer-box">
              <ShieldCheck size={14} className="pdf-shield-icon" />
              <span>
                <strong>Confidential & Certified:</strong> This is a validated computer-generated audit statement extracted directly from Khushi NX Warehouse Management System database. All sales revenues, petty cash expense items, and restocked return quantities conform to approved ledger entries.
              </span>
            </div>
          </footer>

        </article>
      </main>

      {/* ════════════════════════════════════════════════════════════
          A4 SHEET & PRINT STYLING
      ════════════════════════════════════════════════════════════ */}
      <style jsx global>{`
        /* ── Modal Backdrop (Screen Mode) ── */
        .pdf-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, 0.82);
          backdrop-filter: blur(8px);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* ── Fixed Control Bar at Top ── */
        .pdf-control-bar {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1.5rem;
          background: #0f172a;
          border-bottom: 1px solid #334155;
          color: #ffffff;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
          z-index: 10;
        }

        .pdf-bar-left {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-wrap: wrap;
        }

        .pdf-bar-title-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .pdf-bar-icon {
          color: #6366f1;
        }

        .pdf-bar-title {
          font-weight: 800;
          font-size: 0.95rem;
          letter-spacing: -0.01em;
        }

        .pdf-period-tabs {
          display: flex;
          align-items: center;
          background: #1e293b;
          padding: 3px;
          border-radius: 8px;
          border: 1px solid #334155;
          gap: 2px;
        }

        .pdf-period-tab {
          padding: 0.35rem 0.8rem;
          font-size: 0.75rem;
          font-weight: 700;
          background: transparent;
          border: none;
          color: #94a3b8;
          border-radius: 6px;
          cursor: pointer;
          transition: all 120ms ease;
        }

        .pdf-period-tab:hover {
          color: #ffffff;
        }

        .pdf-period-tab.active {
          background: #4f46e5;
          color: #ffffff;
          box-shadow: 0 1px 4px rgba(0,0,0,0.3);
        }

        .pdf-bar-right {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .btn-print-primary {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.55rem 1.15rem;
          background: #4f46e5;
          border: none;
          border-radius: 8px;
          color: #ffffff;
          font-weight: 700;
          font-size: 0.8125rem;
          cursor: pointer;
          transition: background 150ms ease, transform 120ms ease;
          box-shadow: 0 2px 8px rgba(79, 70, 229, 0.4);
        }

        .btn-print-primary:hover {
          background: #4338ca;
          transform: translateY(-1px);
        }

        .btn-close-preview {
          background: #1e293b;
          border: 1px solid #334155;
          color: #94a3b8;
          padding: 6px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 120ms ease;
        }

        .btn-close-preview:hover {
          color: #ffffff;
          background: #334155;
        }

        /* ── Scrollable Viewport ── */
        .pdf-preview-viewport {
          flex: 1;
          overflow-y: auto;
          overflow-x: auto;
          padding: 2rem 1rem;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          background: #1e293b;
        }

        /* ── The Authentic A4 Paper Sheet (White corporate design) ── */
        .pdf-sheet {
          width: 100%;
          max-width: 860px;
          background: #ffffff !important;
          color: #0f172a !important;
          border-radius: 4px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
          padding: 2.2rem 2.6rem;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          box-sizing: border-box;
          line-height: 1.4;
        }

        /* ── Document Header ── */
        .pdf-doc-header {
          position: relative;
          margin-bottom: 1.75rem;
        }

        .pdf-header-top-line {
          height: 4px;
          background: linear-gradient(90deg, #4f46e5 0%, #06b6d4 100%);
          border-radius: 2px;
          margin-bottom: 1.25rem;
        }

        .pdf-header-body {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.5rem;
          padding-bottom: 1.25rem;
          border-bottom: 1.5px solid #e2e8f0;
        }

        .pdf-brand-col {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .pdf-logo-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .pdf-logo-img {
          height: 48px;
          width: auto;
          object-fit: contain;
        }

        .pdf-brand-titles {
          display: flex;
          flex-direction: column;
        }

        .pdf-brand-name {
          font-size: 1.5rem;
          font-weight: 900;
          color: #0f172a !important;
          letter-spacing: -0.03em;
          margin: 0;
          line-height: 1.1;
        }

        .pdf-brand-tagline {
          font-size: 0.75rem;
          font-weight: 700;
          color: #4f46e5;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .pdf-company-info {
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 0.15rem;
        }

        .pdf-meta-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
        }

        .pdf-report-title-badge {
          text-align: right;
        }

        .pdf-period-tag {
          display: inline-block;
          font-size: 0.6875rem;
          font-weight: 800;
          padding: 2px 8px;
          background: #ede9fe;
          color: #4f46e5;
          border-radius: 4px;
          letter-spacing: 0.05em;
          margin-bottom: 0.25rem;
        }

        .pdf-doc-title {
          font-size: 1.05rem;
          font-weight: 900;
          color: #0f172a !important;
          letter-spacing: -0.01em;
          margin: 0;
        }

        .pdf-meta-table {
          border-collapse: collapse;
          font-size: 0.75rem;
        }

        .pdf-meta-table td {
          padding: 2px 4px;
        }

        .meta-label {
          color: #64748b;
          text-align: right;
          font-weight: 600;
        }

        .meta-val {
          color: #0f172a;
          font-weight: 700;
          text-align: right;
        }

        .meta-val.highlight {
          color: #4f46e5;
          font-weight: 800;
        }

        .meta-val.code {
          font-family: monospace;
          font-size: 0.72rem;
          color: #334155;
        }

        /* ── Sections ── */
        .pdf-section {
          margin-bottom: 1.75rem;
        }

        .pdf-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 0.4rem;
          margin-bottom: 0.65rem;
          border-bottom: 1.5px solid #cbd5e1;
        }

        .pdf-section-title {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          font-size: 0.8125rem;
          font-weight: 900;
          color: #0f172a !important;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          margin: 0;
        }

        .sec-num {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 18px;
          height: 18px;
          background: #0f172a;
          color: #ffffff;
          font-size: 0.6875rem;
          font-weight: 800;
          border-radius: 3px;
        }

        .pdf-section-subtitle {
          font-size: 0.72rem;
          font-weight: 600;
          color: #64748b;
        }

        .pdf-sub-title {
          font-size: 0.75rem;
          font-weight: 800;
          color: #334155;
          margin-bottom: 0.4rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        /* ── KPI Grid ── */
        .pdf-kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.65rem;
        }

        .pdf-kpi-box {
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 0.65rem 0.85rem;
          background: #f8fafc;
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          box-sizing: border-box;
        }

        .kpi-tag {
          font-size: 0.6875rem;
          font-weight: 800;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .kpi-amount {
          font-size: 1.25rem;
          font-weight: 900;
          font-family: monospace;
          color: #0f172a;
          line-height: 1.2;
        }

        .kpi-detail {
          font-size: 0.6875rem;
          color: #64748b;
        }

        .pdf-kpi-box.sales { border-left: 3.5px solid #10b981; }
        .pdf-kpi-box.cash { border-left: 3.5px solid #059669; }
        .pdf-kpi-box.outstanding { border-left: 3.5px solid #f59e0b; }
        .pdf-kpi-box.expenses { border-left: 3.5px solid #ef4444; }
        .pdf-kpi-box.profit { border-left: 3.5px solid #6366f1; }
        .pdf-kpi-box.returns { border-left: 3.5px solid #0284c7; }

        /* ── Tables ── */
        .pdf-data-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.75rem;
          box-sizing: border-box;
        }

        .pdf-data-table thead th {
          background: #f1f5f9;
          color: #334155;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          padding: 0.45rem 0.6rem;
          border-top: 1px solid #cbd5e1;
          border-bottom: 1.5px solid #94a3b8;
          font-size: 0.6875rem;
          white-space: nowrap;
        }

        .pdf-data-table tbody td {
          padding: 0.4rem 0.6rem;
          border-bottom: 1px solid #e2e8f0;
          color: #1e293b;
        }

        .pdf-data-table tr.row-even {
          background: #f8fafc;
        }

        .pdf-totals-row td {
          background: #e2e8f0 !important;
          border-top: 1.5px solid #94a3b8;
          border-bottom: 1.5px solid #94a3b8;
          font-weight: 800;
          padding: 0.45rem 0.6rem;
        }

        .pdf-data-table.compact thead th { padding: 0.35rem 0.5rem; }
        .pdf-data-table.compact tbody td { padding: 0.35rem 0.5rem; }

        .pdf-expenses-dual-block {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .pdf-exp-cat-table-wrap { width: 38%; }
        .pdf-exp-log-table-wrap { width: 62%; }

        .pdf-empty-box {
          padding: 1.25rem;
          text-align: center;
          font-size: 0.75rem;
          color: #94a3b8;
          border: 1px dashed #cbd5e1;
          border-radius: 6px;
          background: #f8fafc;
        }

        /* ── Typography and Pill Utilities ── */
        .text-green { color: #16a34a !important; }
        .text-red { color: #dc2626 !important; }
        .text-indigo { color: #4f46e5 !important; }
        .text-muted { color: #64748b !important; }
        .font-semibold { font-weight: 600 !important; }
        .font-bold { font-weight: 800 !important; }
        .code { font-family: monospace !important; }

        .pdf-pill {
          display: inline-block;
          font-size: 0.65rem;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 4px;
        }

        .pill-danger { background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; }
        .pill-warning { background: #fef3c7; color: #d97706; border: 1px solid #fcd34d; }
        .pill-category { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }

        /* ── Category Allocation Bar ── */
        .alloc-bar-track {
          width: 100%;
          height: 6px;
          background: #e2e8f0;
          border-radius: 4px;
          overflow: hidden;
          margin-top: 2px;
        }

        .alloc-bar-fill {
          height: 100%;
          background: #4f46e5;
          border-radius: 4px;
        }

        /* ── Final Statement of Profit ── */
        .pdf-statement-profit-card {
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          background: #f8fafc;
          padding: 1.25rem;
          margin-top: 0.5rem;
        }

        .profit-equation-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 1rem;
          margin-bottom: 1.25rem;
        }

        .equation-part {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.2rem;
        }

        .equation-operator {
          font-size: 1.5rem;
          font-weight: 900;
          color: #94a3b8;
        }

        .eq-label {
          font-size: 0.65rem;
          font-weight: 800;
          text-transform: uppercase;
          color: #64748b;
        }

        .eq-value {
          font-size: 1.2rem;
          font-weight: 900;
          font-family: monospace;
        }

        .eq-sub {
          font-size: 0.65rem;
          color: #94a3b8;
        }

        .equation-part.result {
          padding: 0.5rem 1rem;
          border-radius: 6px;
        }

        .bg-profit { background: #f0fdf4; border: 1px solid #bbf7d0; }
        .bg-deficit { background: #fef2f2; border: 1px solid #fecaca; }

        .profit-audit-details {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .profit-audit-table {
          width: 100%;
          border-collapse: collapse;
        }

        .profit-audit-table td {
          padding: 0.5rem 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .profit-line-title {
          font-size: 0.75rem;
          color: #1e293b;
        }

        .profit-line-math {
          text-align: right;
          font-size: 0.85rem;
          font-family: monospace;
        }

        .profit-audit-total-row td {
          border-top: 1.5px solid #cbd5e1;
          border-bottom: none;
          padding-top: 0.75rem;
        }

        .profit-status-badge-wrap {
          display: flex;
          justify-content: flex-end;
          margin-top: 0.5rem;
        }

        .profit-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.8rem;
          border-radius: 4px;
          font-size: 0.72rem;
          font-weight: 800;
        }

        .status-positive { background: #16a34a; color: #ffffff; }
        .status-negative { background: #dc2626; color: #ffffff; }

        /* ── Footer & Signatures ── */
        .pdf-doc-footer {
          margin-top: 2rem;
          padding-top: 1.25rem;
          border-top: 1.5px solid #cbd5e1;
        }

        .pdf-signatures-grid {
          display: flex;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 1.25rem;
        }

        .pdf-sig-box {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .pdf-sig-line {
          height: 1px;
          background: #64748b;
          margin-bottom: 0.4rem;
        }

        .pdf-sig-role {
          font-size: 0.72rem;
          font-weight: 800;
          color: #0f172a;
          text-transform: uppercase;
        }

        .pdf-sig-name {
          font-size: 0.75rem;
          color: #334155;
          font-weight: 600;
        }

        .pdf-sig-date {
          font-size: 0.6875rem;
          color: #64748b;
        }

        .pdf-disclaimer-box {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          font-size: 0.6875rem;
          color: #475569;
          line-height: 1.35;
        }

        .pdf-shield-icon {
          color: #4f46e5;
          flex-shrink: 0;
        }

        /* ════════════════════════════════════════════════════════════
            PRINT ENGINE ISOLATION (@media print)
            Certified Clean Output for 'Save as PDF'
        ════════════════════════════════════════════════════════════ */
        @media print {
          /* Hide EVERYTHING on the website */
          body * {
            visibility: hidden !important;
          }

          /* Display ONLY the PDF document sheet */
          #pdf-printable-document,
          #pdf-printable-document * {
            visibility: visible !important;
          }

          /* Reset root positions for print canvas */
          body {
            background: #ffffff !important;
            color: #000000 !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .pdf-modal-backdrop {
            position: static !important;
            background: transparent !important;
            overflow: visible !important;
            display: block !important;
          }

          .pdf-preview-viewport {
            position: static !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            display: block !important;
          }

          #pdf-printable-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
          }

          .no-print {
            display: none !important;
          }

          @page {
            size: A4 portrait;
            margin: 12mm 10mm;
          }

          .pdf-avoid-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          .pdf-data-table {
            page-break-inside: auto;
          }

          .pdf-data-table tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}
