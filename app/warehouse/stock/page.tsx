'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Package, TrendingDown, TrendingUp, AlertTriangle, Plus } from 'lucide-react';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { useGetProducts } from '../../../hooks/useProducts';
import ReceiveGoodsModal from '../../../components/warehouse/ReceiveGoodsModal';
import { formatCurrencyINR } from '../../../utils/formatters';

type FilterTab = 'All' | 'LowStock' | 'InStock';

const FILTER_LABELS: Record<FilterTab, string> = {
  All: 'All Stock',
  InStock: 'In Stock (≥10)',
  LowStock: 'Low Stock (<10)',
};

export default function StockOverviewPage() {
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>();
  const [filter, setFilter] = useState<FilterTab>('All');

  const { data: stockItems = [], isLoading } = useGetStock();
  const { data: products = [] } = useGetProducts();

  /* ---- Metrics ---- */
  const totalSets       = stockItems.reduce((a, c) => a + (c.currentStock || 0), 0);
  const totalDispatched = stockItems.reduce((a, c) => a + (c.totalSetsDispatched || 0), 0);
  const lowStockCount   = stockItems.filter((s) => s.currentStock < 10).length;
  const totalValuation  = stockItems.reduce((a, c) => {
    const prod  = typeof c.product === 'object' ? c.product : null;
    const price = prod?.wholesalePrice || 0;
    return a + (c.currentStock || 0) * price;
  }, 0);

  const filteredItems = stockItems.filter((item) => {
    if (filter === 'LowStock') return item.currentStock < 10;
    if (filter === 'InStock')  return item.currentStock >= 10;
    return true;
  });

  const handleOpenReceive = (prodId?: string) => {
    setSelectedProductId(prodId);
    setIsReceiveModalOpen(true);
  };

  /* ---- Stock level helpers ---- */
  const stockLabel = (n: number) => {
    if (n <= 0)  return { text: 'Out of Stock', cls: 'st-chip st-chip--out' };
    if (n < 10)  return { text: `${n} sets`,    cls: 'st-chip st-chip--low' };
    return             { text: `${n} sets`,    cls: 'st-chip st-chip--ok' };
  };

  return (
    <div className="st-page">

      {/* ── HEADER ── */}
      <div className="st-header">
        <div>
          <h1 className="st-title">Stock &amp; Inventory</h1>
          <p className="st-subtitle">Track bundle sets, inward receipts, and dispatch deductions.</p>
        </div>
        <div className="st-header-actions">
          <Link href="/warehouse/dispatches/new" className="btn btn-ghost" style={{ fontSize: '0.8125rem' }}>
            🚚 New Dispatch
          </Link>
          <button onClick={() => handleOpenReceive()} className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
            <Plus size={14} /> Receive Goods
          </button>
        </div>
      </div>

      {/* ── KPI CARDS ── */}
      <div className="st-kpi-grid">
        <div className="kpi-card">
          <Package size={18} className="st-kpi-icon" style={{ color: 'var(--clr-accent)' }} />
          <span className="st-kpi-label">Current Stock</span>
          <span className="st-kpi-value">{totalSets} <small>sets</small></span>
          <span className="st-kpi-sub">in central warehouse</span>
        </div>
        <div className="kpi-card">
          <TrendingUp size={18} className="st-kpi-icon" style={{ color: 'var(--clr-success)' }} />
          <span className="st-kpi-label">Inventory Valuation</span>
          <span className="st-kpi-value" style={{ color: 'var(--clr-success)', fontSize: '1.25rem' }}>
            {formatCurrencyINR(totalValuation)}
          </span>
          <span className="st-kpi-sub">at wholesale rate</span>
        </div>
        <div className="kpi-card">
          <TrendingDown size={18} className="st-kpi-icon" style={{ color: 'var(--clr-info)' }} />
          <span className="st-kpi-label">Total Dispatched</span>
          <span className="st-kpi-value" style={{ color: 'var(--clr-info)' }}>{totalDispatched} <small>sets</small></span>
          <span className="st-kpi-sub">delivered to clients</span>
        </div>
        <div className="kpi-card">
          <AlertTriangle size={18} className="st-kpi-icon" style={{ color: lowStockCount > 0 ? 'var(--clr-warning)' : 'var(--clr-text-muted)' }} />
          <span className="st-kpi-label">Low Stock Alerts</span>
          <span className="st-kpi-value" style={{ color: lowStockCount > 0 ? 'var(--clr-warning)' : 'var(--clr-text-muted)' }}>
            {lowStockCount} <small>items</small>
          </span>
          <span className="st-kpi-sub">under 10-set threshold</span>
        </div>
      </div>

      {/* ── FILTER TABS ── */}
      <div className="st-filters">
        {(Object.keys(FILTER_LABELS) as FilterTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`st-tab ${filter === tab ? 'st-tab--active' : ''}`}
          >
            {FILTER_LABELS[tab]}
          </button>
        ))}
      </div>

      {/* ── STOCK TABLE ── */}
      <div className="st-table-card">
        <div className="st-table-wrap">
          <table className="st-table" aria-label="Stock inventory">
            <thead>
              <tr>
                <th className="st-th">Product</th>
                <th className="st-th">Category</th>
                <th className="st-th st-th--right">Wholesale Rate</th>
                <th className="st-th st-th--center">Current Stock</th>
                <th className="st-th st-th--center">Status</th>
                <th className="st-th st-th--right">Holding Value</th>
                <th className="st-th st-th--right" />
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="st-td-state">
                    <div className="spinner" /> Loading stock…
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="st-td-state">No stock records found.</td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const prod  = typeof item.product === 'object' ? item.product : null;
                  const price = prod?.wholesalePrice || 0;
                  const value = item.currentStock * price;
                  const sl    = stockLabel(item.currentStock);

                  return (
                    <tr key={item._id} className="st-tr">
                      <td className="st-td">
                        <span className="st-prod-code">{prod?.productCode || '—'}</span>
                        <span className="st-prod-name">{prod?.name || 'Dress Style'}</span>
                        {prod?.nameHi && <span className="st-prod-hi">{prod.nameHi}</span>}
                      </td>
                      <td className="st-td">
                        <span className="st-cat-tag">{prod?.category || 'Dress'}</span>
                      </td>
                      <td className="st-td st-td--right st-mono">{formatCurrencyINR(price)}</td>
                      <td className="st-td st-td--center st-mono st-bold">{item.currentStock} sets</td>
                      <td className="st-td st-td--center">
                        <span className={sl.cls}>{sl.text}</span>
                      </td>
                      <td className="st-td st-td--right st-mono" style={{ color: 'var(--clr-success)' }}>
                        {formatCurrencyINR(value)}
                      </td>
                      <td className="st-td st-td--right">
                        <button
                          onClick={() => handleOpenReceive(prod?._id)}
                          className="btn btn-ghost"
                          style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                        >
                          + Receive
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && filteredItems.length > 0 && (
          <div className="st-footer">{filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} shown</div>
        )}
      </div>

      {/* ── RECEIVE MODAL ── */}
      <ReceiveGoodsModal
        isOpen={isReceiveModalOpen}
        onClose={() => setIsReceiveModalOpen(false)}
        products={products}
        selectedProductId={selectedProductId}
      />

      {/* ── SCOPED STYLES ── */}
      <style jsx>{`
        .st-page { display: flex; flex-direction: column; gap: 1.25rem; max-width: 1100px; margin: 0 auto; }

        /* Header */
        .st-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .st-title   { font-size: 1.5rem; font-weight: 800; color: var(--clr-text-primary); letter-spacing: -0.02em; }
        .st-subtitle { font-size: 0.8125rem; color: var(--clr-text-secondary); margin-top: 2px; }
        .st-header-actions { display: flex; align-items: center; gap: 0.625rem; flex-wrap: wrap; }

        /* KPI */
        .st-kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 1rem; }
        .st-kpi-icon { margin-bottom: 4px; }
        .st-kpi-label { font-size: 0.625rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-text-muted); display: block; }
        .st-kpi-value { font-size: 1.5rem; font-weight: 800; color: var(--clr-text-primary); font-variant-numeric: tabular-nums; display: block; line-height: 1.15; margin: 2px 0; }
        .st-kpi-value small { font-size: 0.625rem; font-weight: 600; opacity: 0.65; }
        .st-kpi-sub { font-size: 0.6875rem; color: var(--clr-text-muted); display: block; }

        /* Filter tabs */
        .st-filters { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .st-tab {
          padding: 5px 14px; border: 1px solid var(--clr-border); border-radius: 8px;
          font-size: 0.75rem; font-weight: 600; font-family: inherit; cursor: pointer;
          background: var(--clr-bg-card); color: var(--clr-text-secondary);
          transition: all 150ms ease; white-space: nowrap;
        }
        .st-tab:hover { color: var(--clr-text-primary); border-color: var(--clr-border-hover); }
        .st-tab--active { background: var(--clr-accent); border-color: var(--clr-accent); color: #fff; }

        /* Table card */
        .st-table-card { background: var(--clr-bg-card); border: 1px solid var(--clr-border); border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-card); }
        .st-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
        .st-table { width: 100%; border-collapse: collapse; min-width: 680px; }

        /* Header row */
        .st-th {
          padding: 0.75rem 1rem; font-size: 0.625rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-text-muted);
          background: var(--clr-bg-elevated); border-bottom: 1px solid var(--clr-border);
          text-align: left; white-space: nowrap;
        }
        .st-th--right  { text-align: right; }
        .st-th--center { text-align: center; }

        /* Rows */
        .st-tr { border-bottom: 1px solid var(--clr-border); transition: background 100ms ease; }
        .st-tr:last-child { border-bottom: none; }
        .st-tr:hover { background: var(--clr-bg-elevated); }

        .st-td { padding: 0.875rem 1rem; font-size: 0.8125rem; color: var(--clr-text-primary); vertical-align: middle; }
        .st-td--right  { text-align: right; }
        .st-td--center { text-align: center; }

        .st-mono { font-family: ui-monospace, monospace; font-weight: 600; }
        .st-bold { font-weight: 700; }

        /* Cell content */
        .st-prod-code { font-family: ui-monospace, monospace; font-size: 0.6875rem; font-weight: 700; color: var(--clr-accent); background: var(--clr-accent-glow); padding: 1px 6px; border-radius: 4px; margin-right: 6px; }
        .st-prod-name { font-weight: 600; color: var(--clr-text-primary); display: block; margin-top: 2px; }
        .st-prod-hi   { font-size: 0.6875rem; color: var(--clr-text-muted); display: block; }
        .st-cat-tag   { font-size: 0.6875rem; font-weight: 600; padding: 2px 8px; background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); border-radius: 6px; color: var(--clr-text-secondary); }

        /* Stock chips */
        .st-chip { display: inline-block; font-size: 0.6875rem; font-weight: 600; padding: 3px 9px; border-radius: 99px; white-space: nowrap; }
        .st-chip--ok  { background: rgba(22,163,74,0.1);  color: #15803d; border: 1px solid rgba(22,163,74,0.2); }
        .st-chip--low { background: rgba(245,158,11,0.1); color: #b45309; border: 1px solid rgba(245,158,11,0.2); }
        .st-chip--out { background: rgba(220,38,38,0.08); color: #b91c1c; border: 1px solid rgba(220,38,38,0.2); }
        .dark .st-chip--ok  { background: rgba(34,197,94,0.1);  color: #4ade80; border-color: rgba(34,197,94,0.2); }
        .dark .st-chip--low { background: rgba(245,158,11,0.1); color: #fbbf24; border-color: rgba(245,158,11,0.2); }
        .dark .st-chip--out { background: rgba(239,68,68,0.1);  color: #f87171; border-color: rgba(239,68,68,0.2); }

        /* Table state cell */
        .st-td-state { padding: 3rem; text-align: center; color: var(--clr-text-muted); font-size: 0.875rem; display: flex; align-items: center; justify-content: center; gap: 0.5rem; }

        /* Footer */
        .st-footer { padding: 0.625rem 1rem; border-top: 1px solid var(--clr-border); font-size: 0.75rem; color: var(--clr-text-muted); background: var(--clr-bg-elevated); }

        @media (max-width: 640px) {
          .st-header { flex-direction: column; }
          .st-header-actions { width: 100%; }
          .st-header-actions .btn { flex: 1; justify-content: center; }
          .st-kpi-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
