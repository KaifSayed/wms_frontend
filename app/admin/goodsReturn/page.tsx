'use client';

import { ArrowLeftRight } from 'lucide-react';

export default function GoodsReturnPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.02em' }}>Goods Return</h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', marginTop: 3 }}>
          Defaults and leftover products returned from shops or sold at retail, added back to inventory.
        </p>
      </div>
      <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        <ArrowLeftRight size={40} style={{ margin: '0 auto 1rem', opacity: 0.35 }} />
        <p style={{ fontSize: '0.875rem' }}>Goods Return module — Phase 2. Reserved for future implementation.</p>
      </div>
    </div>
  );
}
