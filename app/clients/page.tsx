'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Plus, X, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { useGetClients, Client, useCreateClient } from '../../hooks/useClients';
import { formatCurrencyINR } from '../../utils/formatters';

const SCORE_BADGE: Record<string, string> = {
  Excellent: 'badge-success',
  Good:      'badge-info',
  Fair:      'badge-warning',
  Average:   'badge-warning',
  Poor:      'badge-danger',
  Blocked:   'badge-danger',
};

const UTIL_COLOR = (pct: number) =>
  pct > 80 ? 'var(--clr-danger)' : pct > 50 ? 'var(--clr-warning)' : 'var(--clr-success)';

const EMPTY_CLIENT = {
  name: '', nameHi: '', shopName: '', phone: '', whatsapp: '',
  address: '', city: '', creditLimit: 150000, creditPeriod: 30, notes: '',
};

export default function ClientsDirectoryPage() {
  const [search, setSearch]               = useState('');
  const [isAddOpen, setIsAddOpen]         = useState(false);
  const [form, setForm]                   = useState(EMPTY_CLIENT);

  const { data: clients = [], isLoading } = useGetClients(search || undefined);
  const createMutation                    = useCreateClient();

  /* Aggregate KPIs */
  const totalOutstanding = clients.reduce((s, c) => s + (c.currentOutstanding || 0), 0);
  const totalPurchased   = clients.reduce((s, c) => s + (c.totalPurchased || 0), 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createMutation.mutateAsync({
      ...form,
      creditLimit:        Number(form.creditLimit),
      creditPeriod:       Number(form.creditPeriod),
      currentOutstanding: 0,
      totalPurchased:     0,
      totalPaid:          0,
      creditScore:        'Good',
      isActive:           true,
    });
    setIsAddOpen(false);
    setForm(EMPTY_CLIENT);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Client &amp; Boutique Directory
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            Manage client credit limits, outstanding receivables, and payment track records.
          </p>
        </div>
        <button id="btn-add-client" className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
          <Plus size={14} /> Add New Client
        </button>
      </div>

      {/* ── KPI CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        <div className="kpi-card">
          <Users size={18} style={{ color: 'var(--clr-accent)' }} />
          <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>
            Active Clients
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--clr-text-primary)', fontFamily: 'monospace', lineHeight: 1.1 }}>
            {isLoading ? '—' : clients.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>boutiques tracked</div>
        </div>

        <div className="kpi-card">
          <AlertCircle size={18} style={{ color: 'var(--clr-warning)' }} />
          <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>
            Total Receivables
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--clr-warning)', fontFamily: 'monospace', lineHeight: 1.1 }}>
            {isLoading ? '—' : formatCurrencyINR(totalOutstanding)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>uncollected across all clients</div>
        </div>

        <div className="kpi-card">
          <TrendingUp size={18} style={{ color: 'var(--clr-success)' }} />
          <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>
            Cumulative Volume
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--clr-success)', fontFamily: 'monospace', lineHeight: 1.1 }}>
            {isLoading ? '—' : formatCurrencyINR(totalPurchased)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>all-time orders placed</div>
        </div>
      </div>

      {/* ── SEARCH BAR ── */}
      <div className="card" style={{ padding: '0.75rem 1rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-muted)', pointerEvents: 'none' }} />
          <input
            id="client-search"
            type="text"
            className="input"
            placeholder="Search by name, boutique, phone, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem', paddingRight: search ? '2.25rem' : undefined }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clr-text-muted)', display: 'flex', alignItems: 'center' }}
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── CLIENT GRID ── */}
      {isLoading ? (
        <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
          Loading client directory...
        </div>
      ) : clients.length === 0 ? (
        <div className="card" style={{ padding: '4rem', textAlign: 'center' }}>
          <Users size={40} style={{ margin: '0 auto 1rem', color: 'var(--clr-text-muted)', opacity: 0.5 }} />
          <p style={{ color: 'var(--clr-text-secondary)', fontSize: '0.875rem' }}>
            {search ? `No clients match "${search}"` : 'No clients yet. Add your first boutique client above.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {clients.map((c) => {
            const utilPct = c.creditLimit > 0
              ? Math.min(Math.round((c.currentOutstanding / c.creditLimit) * 100), 100)
              : 0;
            return (
              <div key={c._id} className="card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Code & Score */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="badge badge-accent" style={{ fontFamily: 'monospace' }}>{c.clientCode}</span>
                  <span className={`badge ${SCORE_BADGE[c.creditScore] || 'badge-neutral'}`}>{c.creditScore}</span>
                </div>

                {/* Name & Shop */}
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--clr-text-primary)', marginBottom: '2px' }}>{c.name}</h3>
                  {c.shopName && (
                    <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', marginBottom: '2px' }}>🏬 {c.shopName}</p>
                  )}
                  <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                    📍 {c.city || 'India'} &nbsp;•&nbsp; 📞 {c.phone}
                  </p>
                </div>

                {/* Credit Utilisation Bar */}
                <div style={{ background: 'var(--clr-bg-elevated)', borderRadius: 'var(--radius-md)', padding: '0.75rem', border: '1px solid var(--clr-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--clr-text-secondary)' }}>Current Dues</span>
                    <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-warning)' }}>
                      {formatCurrencyINR(c.currentOutstanding)}
                    </span>
                  </div>
                  <div style={{ background: 'var(--clr-border)', borderRadius: 99, height: 5, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 99, background: UTIL_COLOR(utilPct), width: `${utilPct}%`, transition: 'width 0.4s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: 'var(--clr-text-muted)', marginTop: '4px' }}>
                    <span>Limit: {formatCurrencyINR(c.creditLimit)}</span>
                    <span>{utilPct}% used</span>
                  </div>
                </div>

                {/* Footer */}
                <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>
                    Terms: <strong style={{ color: 'var(--clr-text-secondary)' }}>{c.creditPeriod}d credit</strong>
                  </span>
                  <Link
                    href={`/clients/${c._id}`}
                    style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--clr-accent)', textDecoration: 'none' }}
                    className="btn-link"
                  >
                    Ledger &amp; Profile →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── ADD CLIENT MODAL ── */}
      {isAddOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '520px', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--clr-text-primary)' }}>Add New Client</h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>Register a new boutique or shop owner</p>
              </div>
              <button className="btn btn-ghost" style={{ padding: '0.375rem 0.5rem', borderRadius: 'var(--radius-sm)' }} onClick={() => { setIsAddOpen(false); setForm(EMPTY_CLIENT); }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Client Name *</label>
                  <input className="input" required placeholder="e.g. Ramesh Patel" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Boutique / Shop Name</label>
                  <input className="input" placeholder="e.g. Patel Silk House" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input className="input" required type="tel" placeholder="9876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input className="input" required placeholder="Indore" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Credit Limit (₹) *</label>
                  <input className="input" required type="number" min="0" style={{ fontFamily: 'monospace' }} value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Credit Period (Days) *</label>
                  <input className="input" required type="number" min="0" style={{ fontFamily: 'monospace' }} value={form.creditPeriod} onChange={(e) => setForm({ ...form, creditPeriod: Number(e.target.value) })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Shop Address</label>
                <textarea className="input" rows={2} placeholder="Market street, shop number, landmark..." value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={{ resize: 'none' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">WhatsApp</label>
                  <input className="input" type="tel" placeholder="9876543210" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Hindi Name (Optional)</label>
                  <input className="input" placeholder="हिंदी नाम" value={form.nameHi} onChange={(e) => setForm({ ...form, nameHi: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="input" rows={2} placeholder="Any additional notes about this client..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={{ resize: 'none' }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)' }}>
                <button type="button" className="btn btn-ghost" onClick={() => { setIsAddOpen(false); setForm(EMPTY_CLIENT); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Saving...' : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
