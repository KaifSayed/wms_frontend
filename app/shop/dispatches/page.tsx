'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { useGetDispatches } from '../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const TABS = ['All', 'Pending', 'Partial', 'Paid', 'Overdue'] as const;
type TabType = (typeof TABS)[number];

const STATUS_BADGE: Record<string, string> = {
  Paid:    'badge-success',
  Partial: 'badge-warning',
  Overdue: 'badge-danger',
  Pending: 'badge-info',
};

export default function ShopDispatchesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('All');
  const [search, setSearch]       = useState('');

  const { data: dispatches = [], isLoading } = useGetDispatches({
    status: activeTab === 'All' ? undefined : activeTab,
    search: search || undefined,
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Shop Inward Deliveries
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            Browse goods dispatches received from the central warehouse.
          </p>
        </div>
        <Link href="/shop/payments/new" className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
          💰 Record Payment
        </Link>
      </div>

      {/* ── TOOLBAR (tabs + search) ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', background: 'var(--clr-bg-elevated)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.375rem 0.875rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 'calc(var(--radius-md) - 3px)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 150ms ease',
                background: activeTab === tab ? 'var(--clr-accent)' : 'transparent',
                color: activeTab === tab ? '#fff' : 'var(--clr-text-secondary)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-muted)', pointerEvents: 'none' }} />
          <input
            id="shop-dispatches-search"
            type="text"
            className="input"
            placeholder="Search dispatch # or client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem', paddingRight: search ? '2.25rem' : undefined }}
          />
          {search && (
            <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clr-text-muted)', display: 'flex', alignItems: 'center' }}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── TABLE ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--clr-bg-elevated)', borderBottom: '1px solid var(--clr-border)' }}>
                {['Dispatch #', 'Date', 'Destination', 'Sets', 'Invoiced', 'Balance Due', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--clr-text-secondary)',
                    textAlign: [4, 5, 7].includes(i) ? 'right' : i === 6 ? 'center' : 'left',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>Loading dispatches...</td>
                </tr>
              ) : dispatches.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                    {search ? `No dispatches match "${search}"` : 'No dispatches found.'}
                  </td>
                </tr>
              ) : (
                dispatches.map((d) => {
                  const totalSets = (d.items || []).reduce((acc, curr) => acc + (curr.quantitySets || 0), 0);
                  return (
                    <tr key={d._id} style={{ borderBottom: '1px solid var(--clr-border)' }} className="table-row-hover">
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-accent)' }}>
                        {d.dispatchNumber}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>
                        {formatDate(d.dispatchDate)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--clr-text-primary)', display: 'block' }}>{d.client?.shopName || d.client?.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{d.client?.city}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--clr-text-secondary)', textAlign: 'right' }}>
                        {totalSets}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-text-primary)' }}>
                        {formatCurrencyINR(d.totalAmount)}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>
                        {d.amountOutstanding > 0
                          ? <span style={{ color: 'var(--clr-danger)' }}>{formatCurrencyINR(d.amountOutstanding)}</span>
                          : <span style={{ color: 'var(--clr-success)' }}>Settled</span>}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                        <span className={`badge ${STATUS_BADGE[d.status] || 'badge-neutral'}`}>{d.status}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <Link
                          href={`/warehouse/dispatches/${d._id}`}
                          className="btn btn-ghost"
                          style={{ fontSize: '0.75rem', padding: '0.25rem 0.625rem' }}
                        >
                          Challan →
                        </Link>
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
  );
}
