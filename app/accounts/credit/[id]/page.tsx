'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useGetCreditRecord, useComputeEligibility } from '../../../../hooks/useCredit';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';
import EligibilityScoreDisplay from '../../../../components/credit/EligibilityScoreDisplay';

const STATUS_BADGE: Record<string, string> = {
  Active:    'badge-info',
  Closed:    'badge-success',
  Overdue:   'badge-danger',
  Defaulted: 'badge-danger',
};

export default function CreditDetailPage() {
  const params = useParams();
  const id     = params?.id as string;

  const { data: record,    isLoading } = useGetCreditRecord(id);
  const { data: eligibility }          = useComputeEligibility(record?.entityRef || '');

  if (isLoading) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        Loading credit record...
      </div>
    );
  }

  if (!record) {
    return (
      <div style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ fontWeight: 700, color: 'var(--clr-text-primary)', marginBottom: '0.5rem' }}>Record Not Found</h2>
        <Link href="/accounts/credit" style={{ fontSize: '0.875rem', color: 'var(--clr-accent)', textDecoration: 'none' }}>
          ← Back to Credit Records
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── BREADCRUMB ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
        <Link href="/accounts/credit" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8125rem' }}>
          <ArrowLeft size={14} /> Credit Records
        </Link>
        <span style={{ color: 'var(--clr-text-muted)' }}>/</span>
        <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--clr-text-primary)' }}>{record.creditCode}</span>
      </div>

      {/* ── RECORD OVERVIEW CARD ── */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span className="badge badge-warning" style={{ fontFamily: 'monospace' }}>{record.creditCode}</span>
              <span className="badge badge-neutral">{record.creditType}</span>
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '4px' }}>
              {record.entityName}
            </h1>
            <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>Entity Category: {record.entity}</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${STATUS_BADGE[record.status] || 'badge-neutral'}`} style={{ fontSize: '0.75rem', padding: '4px 12px' }}>
              {record.status}
            </span>
            {record.dueDate && (
              <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', marginTop: '0.5rem', fontFamily: 'monospace' }}>
                Due: {formatDate(record.dueDate)}
              </div>
            )}
          </div>
        </div>

        {/* ── FINANCIALS STRIP ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
          {[
            { label: 'Approved Ceiling',        value: formatCurrencyINR(record.amountOrValueApproved), color: 'var(--clr-text-primary)' },
            { label: 'Total Settled / Repaid',  value: formatCurrencyINR(record.amountRepaid),          color: 'var(--clr-success)' },
            { label: 'Active Balance Exposure', value: formatCurrencyINR(record.balance),               color: 'var(--clr-warning)' },
          ].map((m) => (
            <div key={m.label} style={{ background: 'var(--clr-bg-elevated)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
              <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '4px' }}>{m.label}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'monospace', color: m.color }}>{m.value}</div>
            </div>
          ))}
        </div>

        {record.notes && (
          <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--clr-border)', fontSize: '0.875rem', color: 'var(--clr-text-secondary)' }}>
            <strong>Notes:</strong> {record.notes}
          </div>
        )}
      </div>

      {/* ── ALGORITHMIC CREDIT EVALUATION ── */}
      {eligibility && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '1rem' }}>
            Algorithmic Credit Evaluation
          </h2>
          <EligibilityScoreDisplay eligibility={eligibility} />
        </div>
      )}
    </div>
  );
}
