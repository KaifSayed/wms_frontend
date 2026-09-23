'use client';

import { useAuthStore } from '../../../store/useAuthStore';
import Link from 'next/link';

const quickLinks = [
  { href: '/accounts/credit', label: 'Credit Records', icon: '📊', sub: 'Eligibility scoring & records', color: '#f59e0b' },
  { href: '/accounts/expenses', label: 'Expense Approvals', icon: '💸', sub: 'Approve or reject requests', color: '#ef4444' },
  { href: '/accounts/reports', label: 'Financial Reports', icon: '📈', sub: 'Daily, weekly, monthly', color: '#22c55e' },
  { href: '/clients', label: 'Client Directory', icon: '👥', sub: 'Manage client ledgers', color: '#6366f1' },
];

export default function AccountsDashboardPage() {
  const { user } = useAuthStore();

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#fbbf24', marginBottom: '4px' }}>
          Finance & Accounts
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Accountant'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          Manage credit scoring, expense approvals, and generate financial reports.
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
        background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(239,68,68,0.05))',
        border: '1px solid rgba(245,158,11,0.2)',
        borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
      }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#fbbf24', marginBottom: '0.5rem' }}>
          Credit Eligibility Score Bands
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {[
            { label: '80-100 Excellent', cls: 'badge-success' },
            { label: '60-79 Good', cls: 'badge-info' },
            { label: '40-59 Average', cls: 'badge-warning' },
            { label: '20-39 Poor', cls: 'badge-danger' },
            { label: '0-19 Blocked', cls: 'badge-neutral' },
          ].map((b) => (
            <span key={b.label} className={`badge ${b.cls}`}>{b.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
