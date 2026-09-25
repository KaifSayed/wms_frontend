'use client';

import { useAuthStore } from '../../../store/useAuthStore';
import { useTranslation } from '../../../hooks/useTranslation';
import Link from 'next/link';

const quickLinks = [
  { href: '/warehouse/dashboard', label: 'Warehouse Hub', icon: '📦', sub: 'Inventory & stock operations', color: '#10b981' },
  { href: '/shop/dashboard', label: 'Shops Hub', icon: '🛍️', sub: 'Dispatches & payment collections', color: '#3b82f6' },
  { href: '/clients', label: 'Clients Directory', icon: '👥', sub: 'Shop owner profiles & ledgers', color: '#8b5cf6' },
  { href: '/admin/settings', label: 'System Settings', icon: '⚙️', sub: 'Business name, thresholds', color: '#06b6d4' },
];

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const { t } = useTranslation();

  return (
    <div>
      {/* Welcome Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-accent-hover)', marginBottom: '4px' }}>
          {t('admin.dashboard.systemAdmin')}
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          {t('admin.dashboard.welcome')}, {user?.name?.split(' ')[0] || 'Admin'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          WMS Phase 1 — Women's Clothing Warehouse & Sales Management Platform
        </p>
      </div>

      {/* System Status Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem 1.5rem',
          marginBottom: '1.75rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>
            System Operational
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)', marginTop: '2px' }}>
            Backend API connected · MongoDB Atlas healthy · Phase 1 modules active
          </div>
        </div>
      </div>

      {/* Quick Links Grid */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', marginBottom: '0.75rem' }}>
          Administration
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{ textDecoration: 'none' }}
            >
              <div
                className="kpi-card"
                style={{ cursor: 'pointer' }}
              >
                <div style={{ fontSize: '1.75rem', marginBottom: '4px' }}>{link.icon}</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--clr-text-primary)' }}>{link.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{link.sub}</div>
                <div style={{
                  marginTop: '0.75rem', fontSize: '0.75rem', fontWeight: 600,
                  color: link.color, display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  Open →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Phase 1 Modules Status */}
      <div>
        <h2 style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', marginBottom: '0.75rem' }}>
          Phase 1 Module Status
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {[
            { label: 'Auth & RBAC', desc: 'JWT login, role guards, permissions', status: 'Live' },
            { label: 'Warehouse & Stock', desc: 'Product catalogue, inventory tracking', status: 'Live' },
            { label: 'Clients Directory', desc: 'Shop owner profiles, ledger', status: 'Live' },
            { label: 'Dispatches', desc: 'Stock deduction, PDF receipts (WMS-DSP)', status: 'Live' },
            { label: 'Payments', desc: 'Payment recording, receipt (WMS-PAY)', status: 'Live' },
            { label: 'Credit Scoring', desc: '4-component eligibility scoring (0-100)', status: 'Live' },
            { label: 'Expenses', desc: 'Submit, approve, pay workflow', status: 'Live' },
            { label: 'Reports & Dashboard', desc: 'Aggregation pipelines, export', status: 'Live' },
            { label: 'i18n (EN + हिन्दी)', desc: 'Bilingual UI with language toggle', status: 'Live' },
          ].map((mod) => (
            <div
              key={mod.label}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'var(--clr-bg-card)', border: '1px solid var(--clr-border)',
                borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-text-primary)' }}>{mod.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{mod.desc}</div>
              </div>
              <span className="badge badge-success">{mod.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
