'use client';

import Link from 'next/link';
import { DollarSign, CreditCard, FileText, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';
import { useGetPayments } from '../../../hooks/usePayments';
import { useGetExpenses } from '../../../hooks/useExpenses';
import { useGetClients } from '../../../hooks/useClients';
import { formatCurrencyINR } from '../../../utils/formatters';

export default function AccountsDashboardPage() {
  const { user } = useAuthStore();

  const { data: payments = [] } = useGetPayments({});
  const { data: expenses = [] } = useGetExpenses({});
  const { data: clients  = [] } = useGetClients();

  /* KPI computations */
  const totalCollected    = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const pendingExpenses   = expenses.filter((e) => e.status === 'Pending').length;
  const totalOutstanding  = clients.reduce((s, c) => s + (c.currentOutstanding || 0), 0);
  const blockedClients    = clients.filter((c) => c.creditScore === 'Blocked').length;

  const kpis = [
    { label: 'Total Collected',     value: formatCurrencyINR(totalCollected),   icon: <DollarSign size={20} />,  color: 'var(--clr-success)' },
    { label: 'Outstanding Dues',    value: formatCurrencyINR(totalOutstanding),  icon: <AlertCircle size={20} />, color: 'var(--clr-warning)' },
    { label: 'Pending Expenses',    value: `${pendingExpenses} claims`,          icon: <FileText size={20} />,    color: pendingExpenses > 0 ? 'var(--clr-danger)' : 'var(--clr-success)' },
    { label: 'Blocked Clients',     value: `${blockedClients}`,                  icon: <Users size={20} />,       color: blockedClients > 0 ? 'var(--clr-danger)' : 'var(--clr-success)' },
  ];

  const quickLinks = [
    { href: '/accounts/credit',     label: 'Credit Records',     icon: <TrendingUp size={18} />,  sub: 'Eligibility scoring & records',    color: 'var(--clr-warning)' },
    { href: '/accounts/expenses',   label: 'Expense Approvals',  icon: <CreditCard size={18} />,  sub: 'Approve or reject requests',       color: 'var(--clr-danger)' },
    { href: '/accounts/reports',    label: 'Financial Reports',  icon: <FileText size={18} />,    sub: 'Daily, weekly, monthly reports',   color: 'var(--clr-success)' },
    { href: '/clients',             label: 'Client Directory',   icon: <Users size={18} />,       sub: 'Manage client ledgers',            color: 'var(--clr-accent)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

      {/* ── WELCOME HEADER ── */}
      <div>
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-warning)', marginBottom: '4px' }}>
          Finance &amp; Accounts
        </div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.025em', marginBottom: '6px' }}>
          Welcome, {user?.name?.split(' ')[0] || 'Accountant'} 👋
        </h1>
        <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
          Manage credit scoring, expense approvals, and generate financial reports.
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
          </div>
        ))}
      </div>

      {/* ── QUICK LINKS ── */}
      <div>
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--clr-text-muted)', marginBottom: '0.75rem' }}>
          Quick Actions
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '1.25rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ color: link.color }}>{link.icon}</div>
                <div style={{ fontWeight: 700, color: 'var(--clr-text-primary)', fontSize: '0.9375rem' }}>{link.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>{link.sub}</div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: link.color, marginTop: '0.25rem' }}>Open →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── CREDIT SCORE BAND REFERENCE ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(239,68,68,0.04))',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
      }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--clr-warning)', marginBottom: '0.75rem' }}>
          Credit Eligibility Score Bands
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {[
            { label: '80-100 · Excellent', cls: 'badge-success' },
            { label: '60-79 · Good',       cls: 'badge-info' },
            { label: '40-59 · Average',    cls: 'badge-warning' },
            { label: '20-39 · Poor',       cls: 'badge-danger' },
            { label: '0-19 · Blocked',     cls: 'badge-neutral' },
          ].map((b) => (
            <span key={b.label} className={`badge ${b.cls}`}>{b.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
