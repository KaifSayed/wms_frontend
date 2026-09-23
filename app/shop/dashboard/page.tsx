'use client';

import { useAuthStore } from '../../../store/useAuthStore';
import Link from 'next/link';

const quickLinks = [
  { href: '/shop/dispatches', label: 'My Dispatches', icon: '🚚', sub: 'View dispatch history', color: '#3b82f6' },
  { href: '/shop/payments', label: 'Payment History', icon: '💳', sub: 'All payments recorded', color: '#22c55e' },
  { href: '/shop/payments/new', label: 'Record Payment', icon: '💰', sub: 'Submit a new payment', color: '#f59e0b' },
];

export default function ShopDashboardPage() {
  const { user } = useAuthStore();

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#60a5fa', marginBottom: '4px' }}>
          Shop Portal
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Manager'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          View your dispatches, record payments, and track outstanding balances.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
            <div className="kpi-card" style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '1.75rem', marginBottom: '4px' }}>{link.icon}</div>
              <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--clr-text-primary)' }}>{link.label}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{link.sub}</div>
              <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', fontWeight: 600, color: link.color }}>Open →</div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(99,102,241,0.05))',
        border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
      }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#60a5fa', marginBottom: '0.5rem' }}>
          Payment Methods Accepted
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {['Cash', 'Bank Transfer', 'UPI', 'Cheque'].map((m) => (
            <span key={m} className="badge badge-info">{m}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
