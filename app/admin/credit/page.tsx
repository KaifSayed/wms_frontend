'use client';

import { CreditCard, TrendingDown, Clock } from 'lucide-react';

export default function CreditPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.02em' }}>Credit</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', marginTop: 3 }}>
          Credit eligibility scoring, borrowing records, and approval management.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          { icon: <CreditCard size={20} />, label: 'Active Credits', value: '—', color: 'var(--clr-accent)' },
          { icon: <TrendingDown size={20} />, label: 'Total Exposure', value: '—', color: 'var(--clr-danger)' },
          { icon: <Clock size={20} />, label: 'Overdue Accounts', value: '—', color: 'var(--clr-warning)' },
        ].map((kpi) => (
          <div key={kpi.label} className="kpi-card">
            <div style={{ color: kpi.color }}>{kpi.icon}</div>
            <div className="text-label">{kpi.label}</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'monospace', lineHeight: 1.1 }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        <CreditCard size={40} style={{ margin: '0 auto 1rem', opacity: 0.35 }} />
        <p style={{ fontSize: '0.875rem' }}>Credit module — Sprint 4. Coming soon.</p>
      </div>
    </div>
  );
}
