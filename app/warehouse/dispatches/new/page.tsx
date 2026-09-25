'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, AlertCircle } from 'lucide-react';
import { useGetClients } from '../../../../hooks/useClients';
import { useGetProducts } from '../../../../hooks/useProducts';
import { useGetStock } from '../../../../hooks/useWarehouseStock';
import { useCreateDispatch } from '../../../../hooks/useDispatches';
import { formatCurrencyINR } from '../../../../utils/formatters';

interface FormItem {
  productId: string;
  quantitySets: number;
  pricePerSet: number;
}

export default function NewDispatchPage() {
  const router = useRouter();
  const { data: clients  = [] } = useGetClients();
  const { data: products = [] } = useGetProducts();
  const { data: stockItems = [] } = useGetStock();

  const [clientId,     setClientId]     = useState('');
  const [paymentType,  setPaymentType]  = useState('Credit');
  const [notes,        setNotes]        = useState('');
  const [formError,    setFormError]    = useState('');
  const [items, setItems] = useState<FormItem[]>([
    { productId: '', quantitySets: 10, pricePerSet: 0 },
  ]);

  const createDispatchMutation = useCreateDispatch();

  /* Stock lookup */
  const stockMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    stockItems.forEach((s) => {
      const pId = typeof s.product === 'object' ? s.product._id : s.product;
      map[pId] = s.currentStock;
    });
    return map;
  }, [stockItems]);

  const selectedClient = clients.find((c) => c._id === clientId);

  const handleProductChange = (index: number, pId: string) => {
    const prod = products.find((p) => p._id === pId);
    const newItems = [...items];
    newItems[index] = { ...newItems[index], productId: pId, pricePerSet: prod?.wholesalePrice || 0 };
    setItems(newItems);
  };

  const handleQtyChange = (index: number, qty: number) => {
    const newItems = [...items];
    newItems[index].quantitySets = qty;
    setItems(newItems);
  };

  const handlePriceChange = (index: number, price: number) => {
    const newItems = [...items];
    newItems[index].pricePerSet = price;
    setItems(newItems);
  };

  const addItemRow    = () => setItems([...items, { productId: '', quantitySets: 10, pricePerSet: 0 }]);
  const removeItemRow = (index: number) => { if (items.length > 1) setItems(items.filter((_, i) => i !== index)); };

  const grandTotal = items.reduce((a, c) => a + (c.quantitySets || 0) * (c.pricePerSet || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!clientId) { setFormError('Please select a destination client.'); return; }
    const validItems = items.filter((item) => item.productId && item.quantitySets > 0);
    if (validItems.length === 0) { setFormError('Please add at least one product line.'); return; }

    for (const item of validItems) {
      const avail = stockMap[item.productId] ?? 0;
      if (item.quantitySets > avail) {
        const prod = products.find((p) => p._id === item.productId);
        setFormError(`Insufficient stock for "${prod?.name}". Requested: ${item.quantitySets}, Available: ${avail} sets.`);
        return;
      }
    }

    const payload = {
      client: clientId,
      items: validItems.map((item) => ({
        product: item.productId,
        quantitySets:  Number(item.quantitySets),
        pricePerSet:   Number(item.pricePerSet),
        totalAmount:   Number(item.quantitySets) * Number(item.pricePerSet),
      })),
      paymentType,
      notes,
    };

    await createDispatchMutation.mutateAsync(payload);
    router.push('/warehouse/dispatches');
  };

  return (
    <div className="nd-page">
      {/* Breadcrumb */}
      <nav className="nd-breadcrumb">
        <Link href="/warehouse/dispatches" className="nd-bc-link">Dispatches</Link>
        <span className="nd-bc-sep">/</span>
        <span className="nd-bc-current">New Dispatch</span>
      </nav>

      {/* Page title */}
      <div className="nd-page-header">
        <h1 className="nd-title">Create New Dispatch</h1>
        <p className="nd-subtitle">Deduct bundle sets from inventory and record client delivery challan.</p>
      </div>

      {/* Error banner */}
      {formError && (
        <div className="nd-error-banner">
          <AlertCircle size={16} />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="nd-form" noValidate>

        {/* ── CLIENT + TERMS ── */}
        <div className="card nd-section">
          <h2 className="nd-section-title">Client &amp; Payment Terms</h2>
          <div className="nd-grid-3">
            <div className="form-group">
              <label className="form-label">Client / Boutique *</label>
              <select
                className="input"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                required
              >
                <option value="">— Choose Client —</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.clientCode} — {c.name} ({c.shopName || c.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Terms *</label>
              <select
                className="input"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
              >
                <option value="Credit">Credit (Post-payment)</option>
                <option value="Advance">Advance Paid</option>
                <option value="Cash">Cash on Delivery</option>
                <option value="Partial">Partial Advance</option>
              </select>
            </div>

            {selectedClient ? (
              <div className="nd-client-card">
                <span className="nd-client-card-label">Client Credit Standing</span>
                <div className="nd-client-card-row">
                  <span className="nd-client-score">{selectedClient.creditScore}</span>
                  <span className="nd-client-due">{formatCurrencyINR(selectedClient.currentOutstanding)} due</span>
                </div>
                <span className="nd-client-limit">Limit: {formatCurrencyINR(selectedClient.creditLimit)}</span>
              </div>
            ) : (
              <div /> /* spacer */
            )}
          </div>
        </div>

        {/* ── LINE ITEMS ── */}
        <div className="card nd-section">
          <div className="nd-items-header">
            <h2 className="nd-section-title">Dispatch Line Items</h2>
            <button type="button" onClick={addItemRow} className="btn btn-ghost" style={{ fontSize: '0.75rem' }}>
              <Plus size={13} /> Add Style
            </button>
          </div>

          <div className="nd-items-list">
            {items.map((row, idx) => {
              const avail     = stockMap[row.productId] ?? 0;
              const lineTotal = (row.quantitySets || 0) * (row.pricePerSet || 0);
              const stockOk   = !row.productId || row.quantitySets <= avail;

              return (
                <div key={idx} className={`nd-item-row ${!stockOk ? 'nd-item-row--warn' : ''}`}>
                  {/* Product select */}
                  <div className="nd-item-product">
                    <label className="form-label">Product Style *</label>
                    <select
                      className={`input ${!stockOk ? 'error' : ''}`}
                      value={row.productId}
                      onChange={(e) => handleProductChange(idx, e.target.value)}
                      required
                    >
                      <option value="">— Select Dress Style —</option>
                      {products.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.productCode} — {p.name} ({p.pieceType})
                        </option>
                      ))}
                    </select>
                    {row.productId && (
                      <span className={`nd-avail ${avail < 10 ? 'nd-avail--warn' : 'nd-avail--ok'}`}>
                        Available: {avail} sets{avail < row.quantitySets ? ' ⚠ Insufficient' : ''}
                      </span>
                    )}
                  </div>

                  {/* Sets */}
                  <div className="nd-item-sets">
                    <label className="form-label">Sets *</label>
                    <input
                      type="number"
                      min="1"
                      max={avail || 9999}
                      className={`input ${!stockOk ? 'error' : ''}`}
                      style={{ fontFamily: 'ui-monospace, monospace' }}
                      value={row.quantitySets}
                      onChange={(e) => handleQtyChange(idx, parseInt(e.target.value) || 0)}
                      required
                    />
                  </div>

                  {/* Rate */}
                  <div className="nd-item-rate">
                    <label className="form-label">Rate / Set (₹) *</label>
                    <input
                      type="number"
                      min="1"
                      className="input"
                      style={{ fontFamily: 'ui-monospace, monospace' }}
                      value={row.pricePerSet}
                      onChange={(e) => handlePriceChange(idx, parseFloat(e.target.value) || 0)}
                      required
                    />
                  </div>

                  {/* Line total */}
                  <div className="nd-item-total">
                    <span className="form-label">Line Total</span>
                    <span className="nd-line-total">{formatCurrencyINR(lineTotal)}</span>
                  </div>

                  {/* Remove row */}
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItemRow(idx)}
                      className="nd-remove-btn"
                      title="Remove row"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── NOTES ── */}
        <div className="card nd-section">
          <div className="form-group">
            <label className="form-label">Dispatch Instructions / Transporter Notes</label>
            <textarea
              rows={2}
              className="input"
              style={{ resize: 'vertical', minHeight: '60px' }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Sent via Indore-Bhopal Fast Parcel, Docket #7819"
            />
          </div>
        </div>

        {/* ── GRAND TOTAL + SUBMIT ── */}
        <div className="nd-footer-bar">
          <div className="nd-grand">
            <span className="nd-grand-label">Total Invoiced Amount</span>
            <span className="nd-grand-value">{formatCurrencyINR(grandTotal)}</span>
          </div>
          <div className="nd-footer-actions">
            <Link href="/warehouse/dispatches" className="btn btn-ghost">Cancel</Link>
            <button
              type="submit"
              disabled={createDispatchMutation.isPending || grandTotal <= 0}
              className="btn btn-primary"
            >
              {createDispatchMutation.isPending ? 'Generating…' : 'Confirm & Dispatch'}
            </button>
          </div>
        </div>
      </form>

      {/* ── SCOPED STYLES ── */}
      <style jsx>{`
        .nd-page { max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem; }

        /* Breadcrumb */
        .nd-breadcrumb { display: flex; align-items: center; gap: 0.375rem; font-size: 0.8125rem; }
        .nd-bc-link { color: var(--clr-text-muted); text-decoration: none; }
        .nd-bc-link:hover { color: var(--clr-text-primary); }
        .nd-bc-sep { color: var(--clr-text-muted); }
        .nd-bc-current { color: var(--clr-text-primary); font-weight: 600; }

        /* Header */
        .nd-page-header { }
        .nd-title    { font-size: 1.5rem; font-weight: 800; color: var(--clr-text-primary); letter-spacing: -0.02em; }
        .nd-subtitle { font-size: 0.8125rem; color: var(--clr-text-secondary); margin-top: 2px; }

        /* Error */
        .nd-error-banner {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.75rem 1rem; background: rgba(220,38,38,0.08);
          border: 1px solid rgba(220,38,38,0.25); border-radius: 10px;
          color: var(--clr-danger); font-size: 0.8125rem; font-weight: 500;
        }

        /* Form */
        .nd-form { display: flex; flex-direction: column; gap: 1rem; }
        .nd-section { padding: 1.5rem; }
        .nd-section-title { font-size: 0.875rem; font-weight: 700; color: var(--clr-text-primary); margin-bottom: 1rem; }

        /* Client / terms grid */
        .nd-grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }

        /* Client card */
        .nd-client-card {
          background: var(--clr-bg-elevated); border: 1px solid var(--clr-border);
          border-radius: 10px; padding: 0.75rem 1rem;
          display: flex; flex-direction: column; gap: 4px;
        }
        .nd-client-card-label { font-size: 0.625rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-text-muted); }
        .nd-client-card-row { display: flex; align-items: center; justify-content: space-between; }
        .nd-client-score { font-size: 0.875rem; font-weight: 700; color: var(--clr-text-primary); }
        .nd-client-due   { font-family: ui-monospace, monospace; font-weight: 700; color: var(--clr-danger); font-size: 0.875rem; }
        .nd-client-limit { font-size: 0.6875rem; color: var(--clr-text-muted); }

        /* Line items */
        .nd-items-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.875rem; }
        .nd-items-list { display: flex; flex-direction: column; gap: 0.75rem; }

        .nd-item-row {
          display: flex; align-items: flex-end; gap: 0.75rem; flex-wrap: wrap;
          padding: 1rem; background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border); border-radius: 12px;
          transition: border-color 150ms;
        }
        .nd-item-row--warn { border-color: rgba(220,38,38,0.4); background: rgba(220,38,38,0.03); }

        .nd-item-product { flex: 1; min-width: 200px; display: flex; flex-direction: column; gap: 4px; }
        .nd-item-sets    { width: 90px; display: flex; flex-direction: column; gap: 4px; }
        .nd-item-rate    { width: 120px; display: flex; flex-direction: column; gap: 4px; }
        .nd-item-total   { width: 110px; display: flex; flex-direction: column; gap: 4px; }
        .nd-line-total   { font-family: ui-monospace, monospace; font-weight: 700; font-size: 1rem; color: var(--clr-text-primary); padding: 0.5rem 0; }

        /* Stock availability */
        .nd-avail { font-size: 0.6875rem; margin-top: 2px; }
        .nd-avail--ok   { color: var(--clr-success); }
        .nd-avail--warn { color: var(--clr-warning); }

        /* Remove btn */
        .nd-remove-btn {
          background: none; border: none; cursor: pointer;
          color: var(--clr-danger); opacity: 0.6; padding: 4px;
          border-radius: 6px; transition: all 150ms; align-self: flex-end;
          margin-bottom: 2px;
        }
        .nd-remove-btn:hover { opacity: 1; background: rgba(220,38,38,0.1); }

        /* Footer bar */
        .nd-footer-bar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 1.5rem; background: var(--clr-bg-card);
          border: 1px solid var(--clr-border); border-radius: 14px;
          box-shadow: var(--shadow-card); flex-wrap: wrap; gap: 1rem;
        }
        .nd-grand { display: flex; flex-direction: column; gap: 2px; }
        .nd-grand-label { font-size: 0.6875rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-text-muted); }
        .nd-grand-value { font-size: 1.75rem; font-weight: 800; font-family: ui-monospace, monospace; color: var(--clr-accent); }
        .nd-footer-actions { display: flex; align-items: center; gap: 0.75rem; }

        @media (max-width: 768px) {
          .nd-grid-3 { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 480px) {
          .nd-grid-3 { grid-template-columns: 1fr; }
          .nd-item-sets, .nd-item-rate, .nd-item-total { width: 100%; }
          .nd-footer-bar { flex-direction: column; align-items: flex-start; }
          .nd-footer-actions { width: 100%; }
          .nd-footer-actions .btn { flex: 1; justify-content: center; }
        }
      `}</style>
    </div>
  );
}
