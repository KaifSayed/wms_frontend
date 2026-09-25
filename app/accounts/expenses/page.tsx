'use client';

import React, { useState } from 'react';
import { X, Receipt } from 'lucide-react';
import {
  useGetExpenses,
  useCreateExpense,
  useApproveExpense,
  useRejectExpense,
  useMarkExpensePaid,
} from '../../../hooks/useExpenses';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const CATEGORIES = [
  'All', 'Transport', 'Tea & Refreshments', 'Misc Work', 'Utilities', 'Repairs', 'Other',
] as const;

const STATUS_BADGE: Record<string, string> = {
  Paid:     'badge-success',
  Approved: 'badge-info',
  Rejected: 'badge-danger',
  Pending:  'badge-warning',
};

export default function ExpensesManagementPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [isAddModalOpen, setIsAddModalOpen]     = useState(false);

  /* New expense form state */
  const [category,    setCategory]    = useState('Transport');
  const [description, setDescription] = useState('');
  const [amount,      setAmount]      = useState<number>(500);
  const [notes,       setNotes]       = useState('');

  const { data: expenses = [], isLoading } = useGetExpenses({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
  });

  const createExpenseMutation = useCreateExpense();
  const approveMutation       = useApproveExpense();
  const rejectMutation        = useRejectExpense();
  const markPaidMutation      = useMarkExpensePaid();

  /* Summary Metrics */
  const totalApprovedPaid = expenses
    .filter((e) => e.status === 'Approved' || e.status === 'Paid')
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const pendingCount = expenses.filter((e) => e.status === 'Pending').length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;
    await createExpenseMutation.mutateAsync({ category, description, amount: Number(amount), notes });
    setIsAddModalOpen(false);
    setDescription('');
    setAmount(500);
    setNotes('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Operating Expense Tracker
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            Audit daily godown, transport, and refreshment expenses with multi-tier approval.
          </p>
        </div>
        <button id="btn-submit-expense" className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>
          <Receipt size={14} /> Submit Expense Claim
        </button>
      </div>

      {/* ── KPI CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Approved & Paid Out', value: formatCurrencyINR(totalApprovedPaid), color: 'var(--clr-danger)', sub: 'operational overhead' },
          { label: 'Pending Approval',    value: `${pendingCount} claims`,             color: pendingCount > 0 ? 'var(--clr-warning)' : 'var(--clr-text-muted)', sub: 'awaiting manager review' },
          { label: 'Total Logged Claims', value: `${expenses.length} claims`,          color: 'var(--clr-text-primary)', sub: 'in current ledger cycle' },
        ].map((m) => (
          <div key={m.label} className="kpi-card">
            <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)' }}>{m.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'monospace', color: m.color, lineHeight: 1.1 }}>{m.value}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* ── CATEGORY FILTER TABS ── */}
      <div style={{ display: 'flex', gap: '4px', background: 'var(--clr-bg-elevated)', padding: '3px', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)', flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '0.375rem 0.875rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              borderRadius: 'calc(var(--radius-md) - 3px)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 150ms ease',
              background: selectedCategory === cat ? 'var(--clr-accent)' : 'transparent',
              color: selectedCategory === cat ? '#fff' : 'var(--clr-text-secondary)',
              whiteSpace: 'nowrap',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── EXPENSES TABLE ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--clr-bg-elevated)', borderBottom: '1px solid var(--clr-border)' }}>
                {['Code', 'Category', 'Description', 'Date', 'Amount', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--clr-text-secondary)',
                    textAlign: [4, 6].includes(i) ? 'right' : i === 5 ? 'center' : 'left',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>Loading expenses...</td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>No expense records found.</td>
                </tr>
              ) : (
                expenses.map((e) => (
                  <tr key={e._id} style={{ borderBottom: '1px solid var(--clr-border)' }} className="table-row-hover">
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-accent)' }}>
                      {e.expenseCode}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="badge badge-neutral">{e.category}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--clr-text-primary)', maxWidth: 260 }}>
                      {e.description}
                      {e.notes && <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>{e.notes}</span>}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--clr-text-secondary)' }}>
                      {formatDate(e.expenseDate)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 800, color: 'var(--clr-danger)', fontSize: '0.9375rem' }}>
                      {formatCurrencyINR(e.amount)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[e.status] || 'badge-neutral'}`}>{e.status}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                        {e.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => approveMutation.mutate(e._id)}
                              className="btn"
                              style={{ fontSize: '0.6875rem', padding: '0.25rem 0.625rem', background: 'rgba(22,163,74,0.1)', color: 'var(--clr-success)', border: '1px solid rgba(22,163,74,0.3)' }}
                            >
                              ✓ Approve
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate({ id: e._id })}
                              className="btn btn-danger"
                              style={{ fontSize: '0.6875rem', padding: '0.25rem 0.625rem' }}
                            >
                              ✕ Reject
                            </button>
                          </>
                        )}
                        {e.status === 'Approved' && (
                          <button
                            onClick={() => markPaidMutation.mutate(e._id)}
                            className="btn btn-primary"
                            style={{ fontSize: '0.6875rem', padding: '0.25rem 0.625rem' }}
                          >
                            Mark Paid
                          </button>
                        )}
                        {e.status === 'Paid' && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--clr-success)' }}>Disbursed ✓</span>
                        )}
                        {e.status === 'Rejected' && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>Declined</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── SUBMIT EXPENSE MODAL ── */}
      {isAddModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--clr-text-primary)' }}>Log Expense Claim</h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)', marginTop: '2px' }}>Submit an operational expense for approval</p>
              </div>
              <button className="btn btn-ghost" style={{ padding: '0.375rem 0.5rem' }} onClick={() => setIsAddModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Expense Category *</label>
                <select id="expense-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="Transport">Transport (Tempo freight, rickshaw)</option>
                  <option value="Tea & Refreshments">Tea &amp; Refreshments (Staff tea/water)</option>
                  <option value="Misc Work">Misc Work (Packaging, tape, supplies)</option>
                  <option value="Utilities">Utilities (Electricity, internet)</option>
                  <option value="Repairs">Repairs (Godown welding, shelves)</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Amount (₹) *</label>
                <input
                  id="expense-amount"
                  type="number"
                  min="1"
                  required
                  className="input"
                  value={amount || ''}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description of Expense *</label>
                <textarea
                  id="expense-desc"
                  rows={2}
                  required
                  className="input"
                  placeholder="e.g. 5 rolls of brown packing tape and marker pens"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Receipt / Voucher Reference</label>
                <input
                  id="expense-ref"
                  type="text"
                  className="input"
                  placeholder="e.g. Bill #819 or Cash Memo"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</button>
                <button
                  type="submit"
                  id="btn-expense-submit"
                  className="btn btn-primary"
                  disabled={createExpenseMutation.isPending || amount <= 0}
                >
                  {createExpenseMutation.isPending ? 'Logging...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
