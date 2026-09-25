import Link from 'next/link';
import { BarChart2, TrendingUp, Calendar } from 'lucide-react';

const REPORT_LINKS = [
  {
    href:  '/accounts/reports/daily',
    label: 'Daily Summary',
    icon:  <Calendar size={20} />,
    sub:   'Dispatches, payments, and expenses for a single day',
    color: 'var(--clr-info)',
  },
  {
    href:  '/accounts/reports/weekly',
    label: 'Weekly Aggregation',
    icon:  <TrendingUp size={20} />,
    sub:   '7-day sales and collection trend analysis',
    color: 'var(--clr-success)',
  },
  {
    href:  '/accounts/reports/monthly',
    label: 'Monthly Statement',
    icon:  <BarChart2 size={20} />,
    sub:   '30-day grouping with category breakdown and PDF export',
    color: 'var(--clr-warning)',
  },
];

export default function ReportsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
          Financial &amp; Inventory Reports
        </h1>
        <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
          Comprehensive sales, outstanding balances, and inventory analytics.
        </p>
      </div>

      {/* ── REPORT LINKS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
        {REPORT_LINKS.map((r) => (
          <Link key={r.href} href={r.href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '1.5rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ color: r.color }}>{r.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--clr-text-primary)' }}>{r.label}</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', lineHeight: 1.5 }}>{r.sub}</div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: r.color, marginTop: '0.25rem' }}>Generate Report →</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
