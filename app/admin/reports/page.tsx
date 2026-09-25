'use client';

import { BarChart3 } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.02em' }}>Reports</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', marginTop: 3 }}>
          Daily, weekly, and monthly reports. Inventory snapshots, outstanding balances, and client performance.
        </p>
      </div>
      <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        <BarChart3 size={40} style={{ margin: '0 auto 1rem', opacity: 0.35 }} />
        <p style={{ fontSize: '0.875rem' }}>Reports module — Sprint 5. Coming soon.</p>
      </div>
    </div>
  );
}
