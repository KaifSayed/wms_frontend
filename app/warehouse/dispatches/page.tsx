'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Plus, X, Printer } from 'lucide-react';
import { useGetDispatches, Dispatch } from '../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';
import DispatchReceiptModal from '../../../components/dispatch/DispatchReceiptModal';

const TABS = ['All', 'Pending', 'Partial', 'Paid', 'Overdue'] as const;
type TabType = (typeof TABS)[number];

const STATUS_STYLE: Record<string, { bg: string; color: string; border: string }> = {
  Paid:    { bg: 'rgba(22,163,74,0.1)',  color: '#15803d', border: 'rgba(22,163,74,0.25)' },
  Partial: { bg: 'rgba(245,158,11,0.1)', color: '#b45309', border: 'rgba(245,158,11,0.25)' },
  Overdue: { bg: 'rgba(220,38,38,0.1)',  color: '#b91c1c', border: 'rgba(220,38,38,0.25)' },
  Pending: { bg: 'rgba(37,99,235,0.1)',  color: '#1d4ed8', border: 'rgba(37,99,235,0.25)' },
};

export default function DispatchesListPage() {
  const [activeTab, setActiveTab]       = useState<TabType>('All');
  const [search, setSearch]             = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<Dispatch | null>(null);

  const { data: dispatches = [], isLoading } = useGetDispatches({
    status: activeTab === 'All' ? undefined : activeTab,
    search: search || undefined,
  });

  return (
    <div className="dp-page">

      {/* ── HEADER ── */}
      <div className="dp-header">
        <div>
          <h1 className="dp-title">Dispatches</h1>
          <p className="dp-subtitle">Track outbound deliveries, client dues, and payment statuses.</p>
        </div>
        <Link href="/warehouse/dispatches/new" className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
          <Plus size={14} /> New Dispatch
        </Link>
      </div>

      {/* ── TOOLBAR ── */}
      <div className="dp-toolbar">
        {/* Status tabs */}
        <div className="dp-tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`dp-tab ${activeTab === tab ? 'dp-tab--active' : ''}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="dp-search-wrap">
          <Search size={14} className="dp-search-icon" />
          <input
            type="text"
            className="dp-search-input"
            placeholder="Search dispatch # or client…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="dp-search-clear" onClick={() => setSearch('')} aria-label="Clear">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="dp-table-card">
        <div className="dp-table-wrap">
          <table className="dp-table" aria-label="Dispatches list">
            <thead>
              <tr>
                <th className="dp-th">Dispatch #</th>
                <th className="dp-th">Client / Boutique</th>
                <th className="dp-th">Date</th>
                <th className="dp-th dp-th--center">Items (Sets)</th>
                <th className="dp-th dp-th--right">Invoice Total</th>
                <th className="dp-th dp-th--right">Outstanding</th>
                <th className="dp-th dp-th--center">Status</th>
                <th className="dp-th dp-th--right" />
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="dp-td-state">
                    <div className="spinner" /> Loading dispatches…
                  </td>
                </tr>
              ) : dispatches.length === 0 ? (
                <tr>
                  <td colSpan={8} className="dp-td-state">No dispatches found for this filter.</td>
                </tr>
              ) : (
                dispatches.map((d) => {
                  const totalSets = (d.items || []).reduce((a, c) => a + (c.quantitySets || 0), 0);
                  const st = STATUS_STYLE[d.status] || STATUS_STYLE.Pending;
                  return (
                    <tr key={d._id} className="dp-tr">
                      <td className="dp-td">
                        <Link href={`/warehouse/dispatches/${d._id}`} className="dp-dispatch-link">
                          {d.dispatchNumber}
                        </Link>
                        <span className="dp-payment-type">{d.paymentType}</span>
                      </td>
                      <td className="dp-td">
                        <span className="dp-client-name">{d.client?.shopName || d.client?.name}</span>
                        <span className="dp-client-sub">
                          {d.client?.city}{d.client?.phone ? ` • ${d.client.phone}` : ''}
                        </span>
                      </td>
                      <td className="dp-td dp-mono dp-date">{formatDate(d.dispatchDate)}</td>
                      <td className="dp-td dp-td--center dp-mono">{totalSets} sets</td>
                      <td className="dp-td dp-td--right dp-mono dp-bold">{formatCurrencyINR(d.totalAmount)}</td>
                      <td className="dp-td dp-td--right dp-mono dp-bold">
                        {d.amountOutstanding > 0 ? (
                          <span style={{ color: 'var(--clr-danger)' }}>{formatCurrencyINR(d.amountOutstanding)}</span>
                        ) : (
                          <span style={{ color: 'var(--clr-success)' }}>Settled</span>
                        )}
                      </td>
                      <td className="dp-td dp-td--center">
                        <span className="dp-status-badge" style={{ background: st.bg, color: st.color, borderColor: st.border }}>
                          {d.status}
                        </span>
                      </td>
                      <td className="dp-td dp-td--right">
                        <div className="dp-actions">
                          <button
                            onClick={() => setSelectedReceipt(d)}
                            className="btn btn-ghost"
                            style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                            title="View Slip"
                          >
                            <Printer size={13} /> Slip
                          </button>
                          <Link
                            href={`/warehouse/dispatches/${d._id}`}
                            className="btn btn-ghost"
                            style={{ fontSize: '0.75rem', padding: '4px 10px', color: 'var(--clr-accent)' }}
                          >
                            View →
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && dispatches.length > 0 && (
          <div className="dp-footer">{dispatches.length} dispatch{dispatches.length !== 1 ? 'es' : ''}</div>
        )}
      </div>

      {/* ── RECEIPT MODAL ── */}
      <DispatchReceiptModal
        dispatch={selectedReceipt}
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

      {/* ── SCOPED STYLES ── */}
      <style jsx>{`
        .dp-page { display: flex; flex-direction: column; gap: 1.25rem; max-width: 1100px; margin: 0 auto; }

        .dp-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .dp-title   { font-size: 1.5rem; font-weight: 800; color: var(--clr-text-primary); letter-spacing: -0.02em; }
        .dp-subtitle { font-size: 0.8125rem; color: var(--clr-text-secondary); margin-top: 2px; }

        /* Toolbar */
        .dp-toolbar { display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap; }

        /* Status tabs */
        .dp-tabs { display: flex; align-items: center; gap: 2px; background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); border-radius: 10px; padding: 3px; }
        .dp-tab {
          height: 30px; padding: 0 0.75rem; border: none; border-radius: 7px;
          font-size: 0.75rem; font-weight: 600; font-family: inherit; cursor: pointer;
          background: transparent; color: var(--clr-text-secondary);
          transition: all 150ms ease; white-space: nowrap;
        }
        .dp-tab:hover { color: var(--clr-text-primary); background: var(--clr-bg-card); }
        .dp-tab--active { background: var(--clr-accent); color: #fff; box-shadow: 0 1px 4px rgba(79,70,229,0.3); }

        /* Search */
        .dp-search-wrap { position: relative; display: flex; align-items: center; flex: 1; max-width: 280px; }
        .dp-search-icon { position: absolute; left: 0.75rem; color: var(--clr-text-muted); pointer-events: none; }
        .dp-search-input {
          width: 100%; height: 38px; padding: 0 2rem 0 2.25rem;
          background: var(--clr-bg-card); border: 1px solid var(--clr-border); border-radius: 10px;
          color: var(--clr-text-primary); font-size: 0.8125rem; font-family: inherit; outline: none;
          transition: border-color 150ms, box-shadow 150ms;
        }
        .dp-search-input::placeholder { color: var(--clr-text-muted); }
        .dp-search-input:focus { border-color: var(--clr-accent); box-shadow: 0 0 0 2px var(--clr-accent-glow); }
        .dp-search-clear { position: absolute; right: 0.5rem; background: none; border: none; cursor: pointer; color: var(--clr-text-muted); display: flex; align-items: center; padding: 2px; }
        .dp-search-clear:hover { color: var(--clr-text-primary); }

        /* Table card */
        .dp-table-card { background: var(--clr-bg-card); border: 1px solid var(--clr-border); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-card); }
        .dp-table-wrap  { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .dp-table { width: 100%; border-collapse: collapse; min-width: 760px; }

        .dp-th {
          padding: 0.75rem 1rem; font-size: 0.625rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-text-muted);
          background: var(--clr-bg-elevated); border-bottom: 1px solid var(--clr-border);
          text-align: left; white-space: nowrap;
        }
        .dp-th--right  { text-align: right; }
        .dp-th--center { text-align: center; }

        .dp-tr { border-bottom: 1px solid var(--clr-border); transition: background 100ms; }
        .dp-tr:last-child { border-bottom: none; }
        .dp-tr:hover { background: var(--clr-bg-elevated); }

        .dp-td { padding: 0.875rem 1rem; font-size: 0.8125rem; color: var(--clr-text-primary); vertical-align: middle; }
        .dp-td--right  { text-align: right; }
        .dp-td--center { text-align: center; }
        .dp-mono { font-family: ui-monospace, monospace; }
        .dp-bold { font-weight: 700; }
        .dp-date { font-size: 0.75rem; color: var(--clr-text-secondary); }

        /* Cell content */
        .dp-dispatch-link { font-family: ui-monospace, monospace; font-weight: 700; color: var(--clr-accent); text-decoration: none; font-size: 0.8125rem; display: block; }
        .dp-dispatch-link:hover { text-decoration: underline; }
        .dp-payment-type { display: block; font-size: 0.6875rem; color: var(--clr-text-muted); margin-top: 1px; }

        .dp-client-name { display: block; font-weight: 600; }
        .dp-client-sub  { display: block; font-size: 0.6875rem; color: var(--clr-text-muted); }

        /* Status badge */
        .dp-status-badge {
          display: inline-block; font-size: 0.6875rem; font-weight: 700;
          padding: 3px 9px; border-radius: 99px; border: 1px solid;
          text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap;
        }

        /* Action buttons */
        .dp-actions { display: flex; align-items: center; justify-content: flex-end; gap: 0.375rem; }

        /* State cell */
        .dp-td-state { padding: 3rem; text-align: center; color: var(--clr-text-muted); font-size: 0.875rem; }

        /* Footer */
        .dp-footer { padding: 0.625rem 1rem; border-top: 1px solid var(--clr-border); font-size: 0.75rem; color: var(--clr-text-muted); background: var(--clr-bg-elevated); }

        @media (max-width: 640px) {
          .dp-header { flex-direction: column; }
          .dp-header .btn { width: 100%; justify-content: center; }
          .dp-search-wrap { max-width: 100%; width: 100%; }
        }
      `}</style>
    </div>
  );
}
