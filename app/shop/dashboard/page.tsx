'use client';

import Link from 'next/link';
import { Truck, CreditCard, Plus, TrendingDown, Clock, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';
import { useGetDispatches } from '../../../hooks/useDispatches';
import { useGetPayments } from '../../../hooks/usePayments';
import { formatCurrencyINR } from '../../../utils/formatters';

export default function ShopDashboardPage() {
  const { user } = useAuthStore();

  const { data: allDispatches = [] } = useGetDispatches({});
  const { data: recentPayments = [] } = useGetPayments({});

  /* KPI Computations */
  const pendingCount   = allDispatches.filter((d) => d.status === 'Pending').length;
  const overdueCount   = allDispatches.filter((d) => d.status === 'Overdue').length;
  const paidCount      = allDispatches.filter((d) => d.status === 'Paid').length;
  const totalOutstanding = allDispatches.reduce((s, d) => s + (d.amountOutstanding || 0), 0);

  const kpis = [
    {
      label: 'Total Outstanding',
      value: formatCurrencyINR(totalOutstanding),
      icon: <TrendingDown size={20} />,
      color: 'var(--clr-warning)',
      sub:  'uncollected balance',
    },
    {
      label: 'Pending Dispatches',
      value: pendingCount.toString(),
      icon: <Clock size={20} />,
      color: 'var(--clr-info)',
      sub:  'awaiting settlement',
    },
    {
      label: 'Overdue Invoices',
      value: overdueCount.toString(),
      icon: <TrendingDown size={20} />,
      color: overdueCount > 0 ? 'var(--clr-danger)' : 'var(--clr-success)',
      sub:  overdueCount > 0 ? 'requires urgent attention' : 'none overdue ✓',
    },
    {
      label: 'Fully Settled',
      value: paidCount.toString(),
      icon: <CheckCircle size={20} />,
      color: 'var(--clr-success)',
      sub:  'dispatches cleared',
    },
  ];

  const quickLinks = [
    { href: '/shop/dispatches',    label: 'My Dispatches',   icon: <Truck size={18} />,     sub: 'View all delivery records' },
    { href: '/shop/payments',      label: 'Payment History', icon: <CreditCard size={18} />, sub: 'All payment receipts' },
    { href: '/shop/payments/new',  label: 'Record Payment',  icon: <Plus size={18} />,       sub: 'Submit new collection' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

      {/* ── WELCOME HEADER ── */}
      <div>
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-info)', marginBottom: '4px' }}>
          Shop Portal
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Manager'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          View your dispatches, record incoming payments, and track outstanding balances.
        </p>
      </div>

      {/* ── KPI CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        {kpis.map((kpi) => (
          <div key={kpi.label} className="kpi-card">
            <div style={{ color: kpi.color }}>{kpi.icon}</div>
            <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>
              {kpi.label}
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', color: kpi.color, lineHeight: 1.1 }}>
              {kpi.value}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* ── QUICK LINKS ── */}
      <div>
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', marginBottom: '0.75rem' }}>
          Quick Actions
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '1.25rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.5rem', transition: 'border-color 150ms ease, box-shadow 150ms ease' }}>
                <div style={{ color: 'var(--clr-accent)' }}>{link.icon}</div>
                <div style={{ fontWeight: 700, color: 'var(--clr-text-primary)', fontSize: '0.9375rem' }}>{link.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{link.sub}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--clr-accent)', marginTop: '0.25rem' }}>Open →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── RECENT PAYMENTS ── */}
      {recentPayments.length > 0 && (
        <div className="card" style={{ padding: '1.25rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, color: 'var(--clr-text-primary)', fontSize: '0.9375rem' }}>Recent Payments</h3>
            <Link href="/shop/payments" style={{ fontSize: '0.75rem', color: 'var(--clr-accent)', textDecoration: 'none', fontWeight: 600 }}>
              View All →
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {recentPayments.slice(0, 5).map((p) => (
              <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.625rem 0', borderBottom: '1px solid var(--clr-border)' }}>
                <div>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-accent)', fontWeight: 700 }}>{p.paymentNumber}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>
                    {p.client?.shopName || p.client?.name} • {p.paymentMethod}
                  </span>
                </div>
                <span style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--clr-success)', fontSize: '0.9375rem' }}>
                  +{formatCurrencyINR(p.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── INFO BANNER ── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--clr-accent-glow), transparent)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
      }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--clr-accent)', marginBottom: '0.5rem' }}>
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
