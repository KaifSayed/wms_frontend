'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useGetPayments } from '../../../hooks/usePayments';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const METHODS = ['All', 'Cash', 'UPI', 'Bank Transfer', 'Cheque'] as const;
type MethodType = (typeof METHODS)[number];

export default function PaymentsHistoryPage() {
  const [method, setMethod] = useState<MethodType>('All');

  const { data: payments = [], isLoading } = useGetPayments({
    paymentMethod: method === 'All' ? undefined : method,
  });

  const totalCollected = payments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Payment Collections History
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            Audit settled payments, UPI transfers, cheques, and cash receipts.
          </p>
        </div>
        <Link href="/shop/payments/new" className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
          <Plus size={14} /> Record New Payment
        </Link>
      </div>

      {/* ── METRIC BAR + METHOD TABS ── */}
      <div className="card" style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>
            Total Collected (Filtered)
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--clr-success)' }}>
            {formatCurrencyINR(totalCollected)}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '4px', background: 'var(--clr-bg-elevated)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)', flexWrap: 'wrap' }}>
          {METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              style={{
                padding: '0.375rem 0.875rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 'calc(var(--radius-md) - 3px)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 150ms ease',
                background: method === m ? 'var(--clr-accent)' : 'transparent',
                color: method === m ? '#fff' : 'var(--clr-text-secondary)',
                whiteSpace: 'nowrap',
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* ── PAYMENTS TABLE ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--clr-bg-elevated)', borderBottom: '1px solid var(--clr-border)' }}>
                {['Receipt #', 'Client Name', 'Date', 'Method', 'Reference / UTR', 'Amount Received', 'Notes'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--clr-text-secondary)',
                    textAlign: i === 5 ? 'right' : 'left',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>Loading payments...</td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>No payment records found.</td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} style={{ borderBottom: '1px solid var(--clr-border)' }} className="table-row-hover">
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-success)' }}>
                      {p.paymentNumber}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--clr-text-primary)', display: 'block' }}>{p.client?.shopName || p.client?.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{p.client?.city}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>
                      {formatDate(p.paymentDate)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="badge badge-neutral">{p.paymentMethod}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                      {p.referenceNumber || '—'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: 'var(--clr-success)', fontSize: '0.9375rem' }}>
                      +{formatCurrencyINR(p.amount)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--clr-text-muted)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.notes || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
