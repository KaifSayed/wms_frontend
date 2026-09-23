'use client';

import { useAuthStore } from '../../../store/useAuthStore';
import Link from 'next/link';

const quickLinks = [
  { href: '/warehouse/products', label: 'Products Catalogue', icon: '🏷️', sub: 'View and manage dress inventory', color: '#10b981' },
  { href: '/warehouse/stock', label: 'Stock Overview', icon: '📦', sub: 'Current inventory levels', color: '#34d399' },
  { href: '/warehouse/dispatches', label: 'Dispatches', icon: '🚚', sub: 'Create and manage dispatches', color: '#6366f1' },
  { href: '/warehouse/dispatches/new', label: 'New Dispatch', icon: '➕', sub: 'Create a new dispatch order', color: '#f59e0b' },
];

export default function WarehouseDashboardPage() {
  const { user } = useAuthStore();

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#34d399', marginBottom: '4px' }}>
          Warehouse Operations
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Manager'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          Manage products, stock levels, and dispatch orders from here.
        </p>
      </div>

      {/* Quick Action Cards */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', marginBottom: '0.75rem' }}>
          Quick Access
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
              <div className="kpi-card" style={{ cursor: 'pointer' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '4px' }}>{link.icon}</div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--clr-text-primary)' }}>{link.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{link.sub}</div>
                <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', fontWeight: 600, color: link.color }}>
                  Open →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Summary Info */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(5,150,105,0.05))',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem 1.5rem',
        }}
      >
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#34d399', marginBottom: '0.5rem' }}>
          Warehouse Module — Phase 1
        </h3>
        <ul style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', lineHeight: 2, paddingLeft: '1rem' }}>
          <li>Products tracked in bundle/set units (1-piece, 2-piece, 3-piece)</li>
          <li>Stock blocked on dispatch if <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 5px', borderRadius: '4px' }}>currentStock &lt; quantityRequested</code></li>
          <li>Low-stock alerts trigger below 10 sets (configurable)</li>
          <li>Dispatch PDF receipt: WMS-DSP-XXXX A4 format</li>
          <li>Stock auto-decrements on dispatch creation</li>
        </ul>
      </div>
    </div>
  );
}
