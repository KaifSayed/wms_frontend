'use client';

import type { Metadata } from 'next';
import { LayoutDashboard, Package, Store, Users, CreditCard, Receipt, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';

const QUICK_LINKS = [
  { href: '/admin/warehouse', label: 'Warehouse', desc: 'Manage inventory & stock', icon: <Package size={20} />, color: 'var(--clr-accent)' },
  { href: '/admin/shops', label: 'Shops & Dispatch', desc: 'Dispatch & payment records', icon: <Store size={20} />, color: '#10b981' },
  { href: '/admin/client', label: 'Clients', desc: 'Client profiles & ledgers', icon: <Users size={20} />, color: '#f59e0b' },
  { href: '/admin/credit', label: 'Credit', desc: 'Credit scoring & records', icon: <CreditCard size={20} />, color: '#8b5cf6' },
  { href: '/admin/expenses', label: 'Expenses', desc: 'Petty cash & approvals', icon: <Receipt size={20} />, color: '#ef4444' },
  { href: '/admin/reports', label: 'Reports', desc: 'Daily / weekly / monthly', icon: <TrendingUp size={20} />, color: '#06b6d4' },
];

export default function AdminDashboardPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
          Admin Dashboard
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--clr-text-secondary)' }}>
          Women's Clothing Warehouse & Sales Management — Phase 1
        </p>
      </div>

      {/* Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
        {QUICK_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{ textDecoration: 'none' }}
          >
            <div className="kpi-card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <div style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)',
                background: `${link.color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: link.color, flexShrink: 0,
              }}>
                {link.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--clr-text-primary)' }}>{link.label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-secondary)', marginTop: 2 }}>{link.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Info banner */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(99,102,241,0.06)' }}>
        <AlertCircle size={18} style={{ color: 'var(--clr-accent)', flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--clr-text-primary)' }}>
            WMS Phase 1 Active
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-secondary)' }}>
            Warehouse · Shops · Credit · Expenses · Clients · Reports modules are live. Phase 2 (Karigar, Fabric, GR) is reserved.
          </div>
        </div>
      </div>
    </div>
  );
}
