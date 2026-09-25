'use client';

import React, { useState, useMemo } from 'react';
import { Search, Plus, X, Eye, Users, AlertCircle, TrendingUp, Upload, Edit2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useGetClients, useCreateClient, Client } from '../../../hooks/useClients';
import { formatCurrencyINR } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types & Constants                                                   */
/* ------------------------------------------------------------------ */

const SCORE_BADGE: Record<string, string> = {
  Excellent: 'badge-success',
  Good:      'badge-info',
  Average:   'badge-warning',
  Poor:      'badge-danger',
  Blocked:   'badge-danger',
};

const EMPTY_FORM = {
  name:         '',
  shopName:     '',
  phone:        '',
  whatsapp:     '',
  address:      '',
  city:         '',
  aadharImage:  null as File | null,
  creditLimit:  150000,
  creditPeriod: 30,
  notes:        '',
  nameHi:       '',
};

/* ------------------------------------------------------------------ */
/*  Add Client Modal                                                    */
/* ------------------------------------------------------------------ */
function AddClientModal({ onClose, onSave }: { onClose: () => void; onSave: (form: typeof EMPTY_FORM) => Promise<void> }) {
  const [form, setForm]   = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof EMPTY_FORM, v: unknown) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try { await onSave(form); }
    finally { setSaving(false); }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
      background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--clr-border)',
        }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--clr-text-primary)' }}>Add New Client</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', marginTop: 2 }}>Register a shop owner or individual vendor</p>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: '0.375rem 0.5rem' }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Person / Shop Name */}
          <div className="form-group">
            <label className="form-label">Person or Shop's Name *</label>
            <input
              id="cl-input-name"
              className="input"
              required
              placeholder="e.g. Ramesh Patel / Patel Silk House"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <div style={{
                display: 'flex', alignItems: 'center', padding: '0 0.75rem',
                background: 'var(--clr-bg-elevated)', border: '1px solid var(--clr-border)',
                borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600,
                color: 'var(--clr-text-secondary)', whiteSpace: 'nowrap',
              }}>
                +91
              </div>
              <input
                id="cl-input-phone"
                type="tel"
                className="input"
                required
                placeholder="9876543210"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
              />
            </div>
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label">Address</label>
            <textarea
              id="cl-input-address"
              className="input"
              rows={2}
              placeholder="Market street, shop number, city..."
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              style={{ resize: 'none' }}
            />
          </div>

          {/* Aadhar Upload */}
          <div className="form-group">
            <label className="form-label">Upload Aadhar Photo (for trust verification)</label>
            <label
              htmlFor="cl-aadhar-upload"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                padding: '0.75rem', borderRadius: 'var(--radius-md)',
                border: '2px dashed var(--clr-border)', background: 'var(--clr-bg-elevated)',
                cursor: 'pointer', color: 'var(--clr-text-secondary)', fontSize: '0.875rem',
                transition: 'all 150ms', fontWeight: 500,
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--clr-accent)'; (e.currentTarget as HTMLElement).style.color = 'var(--clr-accent)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--clr-border)'; (e.currentTarget as HTMLElement).style.color = 'var(--clr-text-secondary)'; }}
            >
              <Upload size={16} />
              {form.aadharImage ? form.aadharImage.name : 'Click to upload Aadhar photo'}
            </label>
            <input
              id="cl-aadhar-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => set('aadharImage', e.target.files?.[0] ?? null)}
            />
          </div>

          {/* Credit Limit & Period (optional advanced) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Credit Limit (₹)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 600, color: 'var(--clr-text-secondary)' }}>₹</span>
                <input
                  className="input"
                  type="number"
                  min={0}
                  value={form.creditLimit}
                  onChange={(e) => set('creditLimit', Number(e.target.value))}
                  style={{ paddingLeft: '1.75rem', fontFamily: 'monospace' }}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Credit Period (Days)</label>
              <input
                className="input"
                type="number"
                min={0}
                value={form.creditPeriod}
                onChange={(e) => set('creditPeriod', Number(e.target.value))}
                style={{ fontFamily: 'monospace' }}
              />
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', justifyContent: 'flex-end', gap: '0.625rem',
            paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)',
          }}>
            <button type="button" id="cl-btn-close" className="btn btn-ghost" onClick={onClose}>Close</button>
            <button type="submit" id="cl-btn-save" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Client Detail Panel (inline row expansion)                         */
/* ------------------------------------------------------------------ */
function ClientDetailPanel({ client, onClose }: { client: Client; onClose: () => void }) {
  const utilPct = client.creditLimit > 0
    ? Math.min(Math.round((client.currentOutstanding / client.creditLimit) * 100), 100)
    : 0;
  const barColor = utilPct > 80 ? 'var(--clr-danger)' : utilPct > 50 ? 'var(--clr-warning)' : 'var(--clr-success)';

  return (
    <div style={{ background: 'var(--clr-bg-elevated)', borderTop: '1px solid var(--clr-border)', padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* Details */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {[
              { label: 'Client Code', value: client.clientCode },
              { label: 'Shop Name',   value: client.shopName || '—' },
              { label: 'City',        value: client.city || '—' },
              { label: 'WhatsApp',    value: client.whatsapp || '—' },
              { label: 'Credit Score', value: client.creditScore },
              { label: 'Credit Period', value: `${client.creditPeriod} days` },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: 'var(--clr-text-muted)', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--clr-text-primary)' }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Credit utilisation bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--clr-text-secondary)' }}>Outstanding: <strong style={{ color: 'var(--clr-warning)' }}>{formatCurrencyINR(client.currentOutstanding)}</strong></span>
              <span style={{ color: 'var(--clr-text-muted)' }}>Limit: {formatCurrencyINR(client.creditLimit)} ({utilPct}% used)</span>
            </div>
            <div style={{ background: 'var(--clr-border)', borderRadius: 99, height: 5, overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 99, background: barColor, width: `${utilPct}%`, transition: 'width 0.4s ease' }} />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0, alignSelf: 'flex-end', flexWrap: 'wrap' }}>
          <button className="btn btn-danger" style={{ gap: '5px' }}><Trash2 size={13} /> Delete</button>
          <button className="btn btn-ghost" style={{ gap: '5px' }}><Edit2 size={13} /> Edit</button>
          <Link href={`/admin/client/${client._id}`} className="btn btn-primary" style={{ textDecoration: 'none', gap: '5px' }}>
            <Eye size={13} /> Ledger
          </Link>
          <button className="btn btn-ghost" onClick={onClose}><X size={13} /> Close</button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                           */
/* ------------------------------------------------------------------ */
export default function ClientsPage() {
  const [search,     setSearch]     = useState('');
  const [isAddOpen,  setIsAddOpen]  = useState(false);
  const [viewClient, setViewClient] = useState<string | null>(null);

  const { data: clients = [], isLoading } = useGetClients(search || undefined);
  const createMutation = useCreateClient();

  /* KPIs */
  const totalOutstanding = useMemo(() => clients.reduce((s, c) => s + (c.currentOutstanding || 0), 0), [clients]);
  const totalPurchased   = useMemo(() => clients.reduce((s, c) => s + (c.totalPurchased || 0), 0), [clients]);

  const handleCreate = async (form: typeof EMPTY_FORM) => {
    await createMutation.mutateAsync({
      name:          form.name,
      nameHi:        form.nameHi,
      shopName:      form.shopName,
      phone:         form.phone,
      whatsapp:      form.whatsapp,
      address:       form.address,
      city:          form.city,
      creditLimit:   Number(form.creditLimit),
      creditPeriod:  Number(form.creditPeriod),
      currentOutstanding: 0,
      totalPurchased:     0,
      totalPaid:          0,
      creditScore:        'Good',
      isActive:           true,
    });
    setIsAddOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── PAGE HEADER ── */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start',
        justifyContent: 'space-between', gap: '1rem',
        paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)',
      }}>
        <div>
          <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--clr-text-primary)', letterSpacing: '-0.02em' }}>
            Clients
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)', marginTop: 3 }}>
            Shop owners, individual vendors and their credit / payment history.
          </p>
        </div>
        <button id="btn-add-client" className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
          <Plus size={15} /> Add Client
        </button>
      </div>

      {/* ── KPI CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        <div className="kpi-card">
          <Users size={18} style={{ color: 'var(--clr-accent)' }} />
          <div className="text-label">Active Clients</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'monospace', lineHeight: 1.1 }}>
            {isLoading ? '—' : clients.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>boutiques tracked</div>
        </div>

        <div className="kpi-card">
          <AlertCircle size={18} style={{ color: 'var(--clr-warning)' }} />
          <div className="text-label">Total Receivables</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', lineHeight: 1.1, color: 'var(--clr-warning)' }}>
            {isLoading ? '—' : formatCurrencyINR(totalOutstanding)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>uncollected</div>
        </div>

        <div className="kpi-card">
          <TrendingUp size={18} style={{ color: 'var(--clr-success)' }} />
          <div className="text-label">Cumulative Volume</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', lineHeight: 1.1, color: 'var(--clr-success)' }}>
            {isLoading ? '—' : formatCurrencyINR(totalPurchased)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>all-time orders</div>
        </div>
      </div>

      {/* ── SEARCH ── */}
      <div style={{ position: 'relative', maxWidth: 400 }}>
        <Search size={13} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-muted)', pointerEvents: 'none' }} />
        <input
          id="cl-search"
          type="text"
          className="input"
          placeholder="Search by name, phone, or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '2.25rem' }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clr-text-muted)', display: 'flex' }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* ── CLIENT TABLE ── */}
      {isLoading ? (
        <div className="loading-container"><div className="spinner" /><div>Loading clients...</div></div>
      ) : clients.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Users size={40} />
            <p>{search ? `No clients match "${search}"` : 'No clients yet. Add your first boutique client above.'}</p>
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone No.</th>
                <th>Address</th>
                <th>Aadhar</th>
                <th style={{ textAlign: 'right' }}>View</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => {
                const isOpen = viewClient === client._id;
                return (
                  <React.Fragment key={client._id}>
                    <tr
                      className="table-row-hover"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setViewClient(isOpen ? null : client._id)}
                    >
                      <td>
                        <span className="badge badge-accent" style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                          {client.clientCode}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)', fontSize: '0.875rem' }}>
                          {client.name}
                        </div>
                        {client.shopName && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{client.shopName}</div>
                        )}
                      </td>
                      <td style={{ color: 'var(--clr-text-secondary)', fontSize: '0.8125rem' }}>
                        +91 {client.phone.replace(/^(\+91|91)/, '')}
                      </td>
                      <td style={{ color: 'var(--clr-text-secondary)', fontSize: '0.8125rem', maxWidth: 180 }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {client.address || client.city || '—'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${client.creditScore === 'Excellent' || client.creditScore === 'Good' ? 'badge-success' : 'badge-warning'}`}>
                          {/* Placeholder: would show "Yes"/"No" based on aadhar upload */}
                          No
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          id={`btn-view-client-${client._id}`}
                          className="btn btn-ghost"
                          style={{ padding: '0.25rem 0.625rem', fontSize: '0.8rem' }}
                          onClick={(e) => { e.stopPropagation(); setViewClient(isOpen ? null : client._id); }}
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>

                    {/* Inline detail panel */}
                    {isOpen && (
                      <tr>
                        <td colSpan={6} style={{ padding: 0, border: 'none' }}>
                          <ClientDetailPanel client={client} onClose={() => setViewClient(null)} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ── ADD CLIENT MODAL ── */}
      {isAddOpen && (
        <AddClientModal
          onClose={() => setIsAddOpen(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}
