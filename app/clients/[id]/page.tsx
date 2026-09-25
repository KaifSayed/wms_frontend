'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { useGetClient, useGetClientLedger } from '../../../hooks/useClients';
import CreditScoreGauge from '../../../components/clients/CreditScoreGauge';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const SCORE_BADGE: Record<string, string> = {
  Excellent: 'badge-success',
  Good:      'badge-info',
  Fair:      'badge-warning',
  Average:   'badge-warning',
  Poor:      'badge-danger',
  Blocked:   'badge-danger',
};

const STATUS_BADGE: Record<string, string> = {
  Paid:     'badge-success',
  Received: 'badge-success',
  Overdue:  'badge-danger',
  Partial:  'badge-warning',
  Pending:  'badge-info',
};

export default function ClientProfilePage() {
  const params = useParams();
  const id     = params?.id as string;

  const { data: client,     isLoading: isClientLoading  } = useGetClient(id);
  const { data: ledgerData, isLoading: isLedgerLoading  } = useGetClientLedger(id);

  if (isClientLoading) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        Loading client profile...
      </div>
    );
  }

  if (!client) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ fontWeight: 700, color: 'var(--clr-text-primary)', marginBottom: '0.5rem' }}>Client Not Found</h2>
        <Link href="/clients" style={{ fontSize: '0.875rem', color: 'var(--clr-accent)', textDecoration: 'none' }}>
          ← Back to Directory
        </Link>
      </div>
    );
  }

  const dispatches = ledgerData?.dispatches || [];
  const payments   = ledgerData?.payments   || [];

  /* Combine into unified chronological ledger */
  const unifiedLedger = [
    ...dispatches.map((d: any) => ({
      type:   'DISPATCH',
      id:     d._id,
      number: d.dispatchNumber,
      date:   d.dispatchDate,
      debit:  d.totalAmount,
      credit: 0,
      status: d.status,
      notes:  d.notes || `${d.items?.length || 0} dress lines`,
    })),
    ...payments.map((p: any) => ({
      type:   'PAYMENT',
      id:     p._id,
      number: p.paymentNumber,
      date:   p.paymentDate,
      debit:  0,
      credit: p.amount,
      status: 'Received',
      notes:  `${p.paymentMethod}${p.referenceNumber ? ` (Ref: ${p.referenceNumber})` : ''}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── BREADCRUMB ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
        <Link href="/clients" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8125rem' }}>
          <ArrowLeft size={14} /> Client Directory
        </Link>
        <span style={{ color: 'var(--clr-text-muted)' }}>/</span>
        <span style={{ color: 'var(--clr-text-primary)', fontWeight: 600 }}>{client.name}</span>
      </div>

      {/* ── PROFILE CARD ── */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '1.5rem', paddingBottom: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)' }}>
          {/* Left: Identity */}
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span className="badge badge-accent" style={{ fontFamily: 'monospace' }}>{client.clientCode}</span>
              <span className={`badge ${SCORE_BADGE[client.creditScore] || 'badge-neutral'}`}>{client.creditScore}</span>
              {client.isActive && <span className="badge badge-success">Active</span>}
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '4px' }}>
              {client.name}
            </h1>
            {client.nameHi && (
              <p style={{ fontSize: '1rem', color: 'var(--clr-text-secondary)', marginBottom: '4px' }}>{client.nameHi}</p>
            )}
            {client.shopName && (
              <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--clr-text-secondary)', marginBottom: '4px' }}>🏬 {client.shopName}</p>
            )}
            <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-muted)' }}>
              📍 {client.address || 'Market St.'}, {client.city} &nbsp;•&nbsp; 📞 {client.phone}
              {client.whatsapp && ` • 💬 WA: ${client.whatsapp}`}
            </p>
          </div>

          {/* Right: Credit Gauge */}
          <div style={{ background: 'var(--clr-bg-elevated)', padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--clr-border)', textAlign: 'center', flexShrink: 0 }}>
            <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '0.5rem' }}>
              Credit Health
            </div>
            <CreditScoreGauge score={client.creditScore} size={140} />
          </div>
        </div>

        {/* ── FINANCIAL METRICS STRIP ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
          {[
            { label: 'Current Due',     value: formatCurrencyINR(client.currentOutstanding), color: 'var(--clr-warning)',  sub: 'unpaid balance' },
            { label: 'Credit Limit',    value: formatCurrencyINR(client.creditLimit),         color: 'var(--clr-text-primary)', sub: `${client.creditPeriod}d terms` },
            { label: 'Total Invoiced',  value: formatCurrencyINR(client.totalPurchased),      color: 'var(--clr-accent)',  sub: 'all-time dispatches' },
            { label: 'Total Paid',      value: formatCurrencyINR(client.totalPaid),            color: 'var(--clr-success)', sub: 'cleared payments' },
          ].map((m) => (
            <div key={m.label} style={{ background: 'var(--clr-bg-elevated)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
              <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '4px' }}>{m.label}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'monospace', color: m.color, lineHeight: 1.1 }}>{m.value}</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--clr-text-muted)', marginTop: '2px' }}>{m.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── LEDGER TABLE ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--clr-text-primary)' }}>Statement of Account (Ledger)</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)', marginTop: '2px' }}>
              Chronological timeline of dispatches (debit) and payments (credit).
            </p>
          </div>
          <Link href="/shop/payments/new" className="btn btn-primary" style={{ fontSize: '0.8125rem' }}>
            <Plus size={14} /> Record Payment
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--clr-bg-elevated)', borderBottom: '1px solid var(--clr-border)' }}>
                {['Date', 'Reference #', 'Transaction Details', 'Debit (₹)', 'Credit (₹)', 'Status'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--clr-text-secondary)',
                    textAlign: i >= 3 ? 'right' : i === 5 ? 'center' : 'left',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLedgerLoading ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>Loading ledger...</td>
                </tr>
              ) : unifiedLedger.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>No transactions found for this client.</td>
                </tr>
              ) : (
                unifiedLedger.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid var(--clr-border)' }}
                    className="table-row-hover">
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>
                      {formatDate(row.date)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-accent)' }}>{row.number}</span>
                      <span style={{ display: 'block', fontSize: '0.6875rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase' }}>{row.type}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--clr-text-secondary)', maxWidth: 220 }}>{row.notes}</td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>
                      {row.debit > 0
                        ? <span style={{ color: 'var(--clr-text-primary)' }}>{formatCurrencyINR(row.debit)}</span>
                        : <span style={{ color: 'var(--clr-text-muted)' }}>—</span>}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700 }}>
                      {row.credit > 0
                        ? <span style={{ color: 'var(--clr-success)' }}>+{formatCurrencyINR(row.credit)}</span>
                        : <span style={{ color: 'var(--clr-text-muted)' }}>—</span>}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[row.status] || 'badge-neutral'}`}>{row.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── CLIENT NOTES ── */}
      {client.notes && (
        <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '0.5rem' }}>Internal Notes</div>
          <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-secondary)', lineHeight: 1.6 }}>{client.notes}</p>
        </div>
      )}
    </div>
  );
}
