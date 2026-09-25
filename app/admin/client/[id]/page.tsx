'use client';

import { useRouter } from 'next/navigation';

export default function ClientDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="btn btn-ghost" onClick={() => router.back()}>← Back</button>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--clr-text-primary)' }}>Client Profile & Ledger</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>Client ID: {params.id}</p>
        </div>
      </div>
      <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
        <p style={{ fontSize: '0.875rem' }}>Full client ledger, dispatch history, payment history, and credit score gauge — Sprint 3.</p>
      </div>
    </div>
  );
}
