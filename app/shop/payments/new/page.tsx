'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useGetClients } from '../../../../hooks/useClients';
import { useGetDispatches } from '../../../../hooks/useDispatches';
import { useCreatePayment } from '../../../../hooks/usePayments';
import { formatCurrencyINR } from '../../../../utils/formatters';

export default function RecordPaymentPage() {
  const router = useRouter();
  const { data: clients = [] } = useGetClients();

  const [clientId,         setClientId]         = useState('');
  const [dispatchId,       setDispatchId]       = useState('');
  const [amount,           setAmount]           = useState<number>(0);
  const [paymentMethod,    setPaymentMethod]    = useState('UPI');
  const [referenceNumber,  setReferenceNumber]  = useState('');
  const [notes,            setNotes]            = useState('');

  const { data: dispatches = [] } = useGetDispatches({ client: clientId || undefined });
  const createPaymentMutation     = useCreatePayment();

  const selectedClient    = clients.find((c) => c._id === clientId);
  const pendingDispatches = dispatches.filter((d) => d.amountOutstanding > 0);

  const handleSelectDispatch = (dId: string) => {
    setDispatchId(dId);
    const dsp = dispatches.find((d) => d._id === dId);
    if (dsp && dsp.amountOutstanding > 0) {
      setAmount(dsp.amountOutstanding);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || amount <= 0) {
      alert('Please select a client and specify a valid payment amount.');
      return;
    }

    await createPaymentMutation.mutateAsync({
      client:          clientId,
      dispatch:        dispatchId || undefined,
      amount:          Number(amount),
      paymentMethod,
      referenceNumber: referenceNumber || undefined,
      notes:           notes || undefined,
    });

    router.push('/shop/payments');
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── BREADCRUMB ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
        <Link href="/shop/payments" className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8125rem' }}>
          <ArrowLeft size={14} /> Payments
        </Link>
        <span style={{ color: 'var(--clr-text-muted)' }}>/</span>
        <span style={{ color: 'var(--clr-text-primary)', fontWeight: 600 }}>Record Payment</span>
      </div>

      {/* ── FORM CARD ── */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div style={{ paddingBottom: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)' }}>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Record Client Settlement Payment
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            Capture incoming funds, reduce client ledger balance, and mark dispatches paid.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Client Selection */}
          <div className="form-group">
            <label className="form-label">Select Client / Boutique *</label>
            <select
              id="payment-client"
              className="input"
              value={clientId}
              onChange={(e) => { setClientId(e.target.value); setDispatchId(''); setAmount(0); }}
              required
            >
              <option value="">— Choose Paying Client —</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.clientCode} — {c.name} ({c.shopName || c.city}) — Due: {formatCurrencyINR(c.currentOutstanding)}
                </option>
              ))}
            </select>
          </div>

          {/* Client Context */}
          {selectedClient && (
            <div style={{ background: 'var(--clr-bg-elevated)', borderRadius: 'var(--radius-md)', padding: '0.875rem 1rem', border: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '2px' }}>Total Outstanding</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--clr-warning)' }}>
                  {formatCurrencyINR(selectedClient.currentOutstanding)}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-secondary)', marginBottom: '2px' }}>Credit Score</div>
                <div style={{ fontWeight: 700, color: 'var(--clr-text-primary)' }}>{selectedClient.creditScore}</div>
              </div>
            </div>
          )}

          {/* Link to Dispatch (optional) */}
          {clientId && (
            <div className="form-group">
              <label className="form-label">Link to Invoice / Dispatch (Optional)</label>
              <select
                id="payment-dispatch"
                className="input"
                value={dispatchId}
                onChange={(e) => handleSelectDispatch(e.target.value)}
              >
                <option value="">— Apply to Oldest Dues / General Advance —</option>
                {pendingDispatches.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.dispatchNumber} — Invoiced: {formatCurrencyINR(d.totalAmount)} (Due: {formatCurrencyINR(d.amountOutstanding)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Amount & Method */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Amount Received (₹) *</label>
              <input
                id="payment-amount"
                type="number"
                min="1"
                required
                className="input"
                value={amount || ''}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem' }}
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method *</label>
              <select
                id="payment-method"
                className="input"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="UPI">UPI (Google Pay / PhonePe)</option>
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="Cash">Cash Handover</option>
                <option value="Cheque">Bank Cheque</option>
              </select>
            </div>
          </div>

          {/* Reference # */}
          <div className="form-group">
            <label className="form-label">Reference / Transaction ID / Cheque #</label>
            <input
              id="payment-ref"
              type="text"
              className="input"
              placeholder="e.g. UPI Ref #408912384920 or Cheque #891201"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              style={{ fontFamily: 'monospace' }}
            />
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              id="payment-notes"
              rows={2}
              className="input"
              placeholder="Payment remarks or receiver memo..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={{ resize: 'none' }}
            />
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)' }}>
            <Link href="/shop/payments" className="btn btn-ghost">Cancel</Link>
            <button
              id="btn-submit-payment"
              type="submit"
              className="btn btn-primary"
              disabled={createPaymentMutation.isPending || amount <= 0}
            >
              {createPaymentMutation.isPending ? 'Processing...' : 'Record Payment (₹)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
