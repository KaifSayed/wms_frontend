'use client';

import React, { useState, useMemo } from 'react';
import { Search, Plus, X, Eye, ChevronDown, Store, Trash2, Edit2, Info } from 'lucide-react';
import { useGetDispatches, useCreateDispatch, Dispatch } from '../../../hooks/useDispatches';
import { useGetClients, Client } from '../../../hooks/useClients';
import { useGetProducts, Product } from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types & Constants                                                   */
/* ------------------------------------------------------------------ */

const DATE_FILTERS = ['D', 'W', 'M', 'Y', 'C'] as const;
type DateFilter = (typeof DATE_FILTERS)[number];

const DATE_FILTER_LABEL: Record<DateFilter, string> = {
  D: 'Today',
  W: 'This Week',
  M: 'This Month',
  Y: 'This Year',
  C: 'Custom',
};

const STATUS_BADGE: Record<string, string> = {
  Paid: 'badge-success',
  Partial: 'badge-warning',
  Overdue: 'badge-danger',
  Pending: 'badge-info',
};

interface DispatchItem {
  productId: string;
  productName: string;
  quantitySets: number;
  pricePerSet: number;
  totalAmount: number;
}

interface DispatchFormData {
  clientId: string;
  paymentMode: 'Cash' | 'Online';
  paymentStatus: 'Fully Paid' | 'Pending';
  amountPaid: number;
  notes: string;
  items: DispatchItem[];
}

const EMPTY_FORM: DispatchFormData = {
  clientId: '',
  paymentMode: 'Cash',
  paymentStatus: 'Fully Paid',
  amountPaid: 0,
  notes: '',
  items: [],
};

/* ------------------------------------------------------------------ */
/*  Dispatch Form Modal (Matching Shop.png)                            */
/* ------------------------------------------------------------------ */
function AddDispatchModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (form: DispatchFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<DispatchFormData>(EMPTY_FORM);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qtyInput, setQtyInput] = useState(1);
  const [stockError, setStockError] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: clients = [] } = useGetClients();
  const { data: products = [] } = useGetProducts();
  const { data: stock = [] } = useGetStock();

  // Stock map in SETS
  const stockMap = useMemo(() => {
    const m: Record<string, number> = {};
    stock.forEach((s: any) => {
      m[s.product?._id ?? s.product] = s.currentStock ?? 0;
    });
    return m;
  }, [stock]);

  /* Total price auto-calculated: sum of (sets * pricePerSet) */
  const totalPrice = useMemo(() => {
    return form.items.reduce((s, i) => s + i.totalAmount, 0);
  }, [form.items]);

  /* Pending amount auto-calculated */
  const effectiveAmountPaid = form.paymentStatus === 'Fully Paid' ? totalPrice : form.amountPaid;
  const pendingAmount = Math.max(0, totalPrice - effectiveAmountPaid);

  // Selected product stock details
  const currentProd = products.find((p) => p._id === selectedProduct);
  const availableStock = currentProd ? (stockMap[currentProd._id] ?? 0) : 0;

  const addProduct = () => {
    if (!selectedProduct || !currentProd) return;
    setStockError('');

    // Check existing sets already added to this dispatch order
    const alreadyAdded = form.items
      .filter((i) => i.productId === currentProd._id)
      .reduce((sum, i) => sum + i.quantitySets, 0);

    const requestedTotal = alreadyAdded + qtyInput;

    // Strict inventory check per user requirement
    if (requestedTotal > availableStock) {
      setStockError(
        `Cannot take more than ${availableStock} sets as it is not available in inventory. (Available: ${availableStock} sets, in order: ${alreadyAdded} sets)`
      );
      return;
    }

    const price = currentProd.pricePerSet || currentProd.wholesalePrice || 0;
    const itemTotal = price * qtyInput;

    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: currentProd._id,
          productName: currentProd.name,
          quantitySets: qtyInput,
          pricePerSet: price,
          totalAmount: itemTotal, // e.g. 10 * 100 = 1000
        },
      ],
    }));

    setSelectedProduct('');
    setQtyInput(1);
  };

  const removeItem = (idx: number) => {
    setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientId || form.items.length === 0) return;
    setSaving(true);
    try {
      await onSave({
        ...form,
        amountPaid: form.paymentStatus === 'Fully Paid' ? totalPrice : form.amountPaid,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sh-modal-overlay">
      <div className="sh-modal-card" id="modal-add-entry">
        {/* Header */}
        <div className="sh-modal-header">
          <h2 className="sh-modal-title">Add Entry</h2>
          <button className="sh-modal-close-btn" onClick={onClose} id="btn-close-dispatch-modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="sh-modal-body">
          {/* 1. Select Client */}
          <div className="sh-form-field">
            <label className="sh-form-label" htmlFor="sh-select-client">
              Select Client
            </label>
            <div className="select-with-arrow">
              <select
                id="sh-select-client"
                className="sh-modal-input"
                required
                value={form.clientId}
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              >
                <option value="">— Select Client —</option>
                {clients.map((c: Client) => (
                  <option key={c._id} value={c._id}>
                    {c.name} {c.shopName ? `(${c.shopName})` : ''} {c.phone ? `· ${c.phone}` : ''}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="select-icon" />
            </div>
          </div>

          {/* 2. Select Products/Designs */}
          <div className="sh-form-field">
            <label className="sh-form-label" htmlFor="sh-select-product">
              Select Products/Designs
            </label>
            <div className="product-picker-row">
              <div className="select-with-arrow" style={{ flex: 1 }}>
                <select
                  id="sh-select-product"
                  className="sh-modal-input"
                  value={selectedProduct}
                  onChange={(e) => {
                    setSelectedProduct(e.target.value);
                    setStockError('');
                  }}
                >
                  <option value="">— Choose a Product/Design —</option>
                  {products.map((p: Product) => {
                    const sets = stockMap[p._id] ?? 0;
                    const price = p.pricePerSet || p.wholesalePrice || 0;
                    return (
                      <option key={p._id} value={p._id}>
                        {p.productCode}: {p.name} · ₹{price}/set ({sets} sets in stock)
                      </option>
                    );
                  })}
                </select>
                <ChevronDown size={14} className="select-icon" />
              </div>

              <div className="qty-wrap">
                <input
                  id="input-dispatch-qty"
                  type="number"
                  className="sh-modal-input qty-input"
                  min={1}
                  max={availableStock || 9999}
                  value={qtyInput}
                  onChange={(e) => {
                    setQtyInput(Math.max(1, Number(e.target.value)));
                    setStockError('');
                  }}
                  title="Number of sets to dispatch"
                />
                <span className="qty-unit">sets</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary add-prod-btn"
                onClick={addProduct}
                disabled={!selectedProduct || availableStock <= 0}
                id="btn-add-item-to-order"
              >
                <Plus size={14} /> Add
              </button>
            </div>

            {/* Inventory alert if exceeded */}
            {stockError && (
              <div className="stock-error-msg" role="alert">
                ⚠ {stockError}
              </div>
            )}
          </div>

          {/* 3. Selected Products List from sketch */}
          {form.items.length > 0 && (
            <div className="selected-items-card">
              <div className="selected-items-header">Selected Products:</div>
              <div className="selected-items-list">
                {form.items.map((item, idx) => (
                  <div key={idx} className="selected-item-row">
                    <div className="item-info">
                      <span className="item-name">{item.productName}</span>
                      <span className="item-calc">
                        {item.quantitySets} sets × ₹{item.pricePerSet} = ₹{item.totalAmount}
                      </span>
                    </div>

                    <div className="item-actions">
                      <span className="item-pes-pill">
                        {item.quantitySets} sets
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="item-remove-btn"
                        title="Remove item"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Price: Rs: (Auto cal) */}
              <div className="total-price-row">
                <span className="total-label">Total Price:</span>
                <span className="total-val">Rs: {totalPrice.toLocaleString('en-IN')} (Auto cal)</span>
              </div>
            </div>
          )}

          {/* 4. Payment Method: Paying with Cash or Paying Online */}
          <div className="sh-form-field">
            <label className="sh-form-label">Payment Method</label>
            <div className="toggle-btn-row">
              <button
                type="button"
                className={`mode-toggle-btn ${form.paymentMode === 'Cash' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, paymentMode: 'Cash' })}
                id="btn-pay-cash"
              >
                Paying with Cash
              </button>
              <button
                type="button"
                className={`mode-toggle-btn ${form.paymentMode === 'Online' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, paymentMode: 'Online' })}
                id="btn-pay-online"
              >
                Paying Online
              </button>
            </div>
          </div>

          {/* 5. Payment Status: Fully Paid or Pending (Amount Paid) */}
          <div className="sh-form-field">
            <label className="sh-form-label">Payment Status</label>
            <div className="toggle-btn-row">
              <button
                type="button"
                className={`mode-toggle-btn ${form.paymentStatus === 'Fully Paid' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, paymentStatus: 'Fully Paid' })}
                id="btn-fully-paid"
              >
                Fully Paid
              </button>
              <button
                type="button"
                className={`mode-toggle-btn ${form.paymentStatus === 'Pending' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, paymentStatus: 'Pending' })}
                id="btn-pending-paid"
              >
                Pending (Amount Paid)
              </button>
            </div>
          </div>

          {/* If Pending: Input for Amount Paid and Pending Amount (Auto Cal) */}
          {form.paymentStatus === 'Pending' && (
            <div className="pending-section">
              <div className="sh-form-field">
                <label className="sh-form-label" htmlFor="sh-input-amount-paid">
                  Amount Paid (Rs):
                </label>
                <input
                  id="sh-input-amount-paid"
                  type="number"
                  min={0}
                  max={totalPrice}
                  className="sh-modal-input"
                  value={form.amountPaid}
                  onChange={(e) =>
                    setForm({ ...form, amountPaid: Number(e.target.value) })
                  }
                  placeholder="0"
                />
              </div>

              <div className="pending-calc-badge">
                <span>Pending Amount:</span>
                <strong>Rs: {pendingAmount.toLocaleString('en-IN')} (Auto Cal)</strong>
              </div>
            </div>
          )}

          {/* Buttons: [ Close ] [ Save ] */}
          <div className="sh-modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} id="btn-cancel-dispatch">
              Close
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || form.items.length === 0 || !form.clientId}
              id="btn-save-dispatch"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .sh-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 70;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .sh-modal-card {
          width: 100%;
          max-width: 520px;
          max-height: 92vh;
          overflow-y: auto;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 18px;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
        }

        .sh-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--clr-border);
        }

        .sh-modal-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin: 0;
        }

        .sh-modal-close-btn {
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          padding: 4px;
        }
        .sh-modal-close-btn:hover {
          color: var(--clr-text-primary);
        }

        .sh-modal-body {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .sh-form-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .sh-form-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .sh-modal-input {
          width: 100%;
          height: 42px;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          padding: 0 0.875rem;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
          font-family: inherit;
        }
        .sh-modal-input:focus {
          border-color: var(--clr-accent);
        }

        .select-with-arrow {
          position: relative;
          display: flex;
          align-items: center;
        }
        .select-icon {
          position: absolute;
          right: 0.75rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .product-picker-row {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .qty-wrap {
          position: relative;
          width: 90px;
          display: flex;
          align-items: center;
        }
        .qty-input {
          padding-right: 2.2rem;
          text-align: center;
          font-weight: 700;
          font-family: monospace;
        }
        .qty-unit {
          position: absolute;
          right: 0.5rem;
          font-size: 0.65rem;
          color: var(--clr-text-muted);
          font-weight: 600;
          pointer-events: none;
        }

        .add-prod-btn {
          white-space: nowrap;
          height: 42px;
          padding: 0 0.85rem;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          border-radius: 8px;
        }

        .stock-error-msg {
          font-size: 0.75rem;
          color: #dc2626;
          background: rgba(220, 38, 38, 0.08);
          padding: 0.4rem 0.6rem;
          border-radius: 6px;
          border: 1px solid rgba(220, 38, 38, 0.2);
        }

        /* Selected items card matching Shop.png */
        .selected-items-card {
          border: 1.5px solid var(--clr-border);
          border-radius: 12px;
          background: var(--clr-bg-elevated);
          overflow: hidden;
        }

        .selected-items-header {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.5rem 0.85rem;
          background: var(--clr-bg-card);
          border-bottom: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
        }

        .selected-items-list {
          display: flex;
          flex-direction: column;
        }

        .selected-item-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.6rem 0.85rem;
          border-bottom: 1px dashed var(--clr-border);
        }
        .selected-item-row:last-child {
          border-bottom: none;
        }

        .item-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .item-name {
          font-weight: 700;
          font-size: 0.85rem;
          color: var(--clr-text-primary);
        }

        .item-calc {
          font-size: 0.72rem;
          color: var(--clr-text-muted);
          font-family: monospace;
        }

        .item-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .item-pes-pill {
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
          font-weight: 700;
          font-size: 0.75rem;
          padding: 2px 8px;
          border-radius: 6px;
          font-family: monospace;
        }

        .item-remove-btn {
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          padding: 2px;
        }
        .item-remove-btn:hover {
          color: #dc2626;
        }

        .total-price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem 0.85rem;
          border-top: 2px solid var(--clr-border);
          background: var(--clr-bg-card);
        }

        .total-label {
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .total-val {
          font-size: 1rem;
          font-weight: 900;
          font-family: monospace;
          color: var(--clr-accent);
        }

        /* Toggle Button Rows */
        .toggle-btn-row {
          display: flex;
          gap: 0.5rem;
        }

        .mode-toggle-btn {
          flex: 1;
          height: 38px;
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
          font-weight: 700;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 120ms ease;
        }
        .mode-toggle-btn.active {
          border-color: var(--clr-accent);
          background: rgba(184, 134, 11, 0.12);
          color: var(--clr-accent);
        }

        .pending-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(217, 119, 6, 0.06);
          border: 1px dashed rgba(217, 119, 6, 0.3);
          border-radius: 8px;
        }

        .pending-calc-badge {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: #b45309;
        }

        .sh-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--clr-border);
        }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Shops Page                                                     */
/* ------------------------------------------------------------------ */
export default function ShopsPage() {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('D');
  const [customDate, setCustomDate] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewDispatch, setViewDispatch] = useState<Dispatch | null>(null);

  const { data: dispatches = [], isLoading } = useGetDispatches({
    search: search || undefined,
  });
  const { data: stockList = [] } = useGetStock();
  const createDispatchMutation = useCreateDispatch();

  // Total available stock sets in warehouse inventory
  const totalAvailableStock = useMemo(() => {
    return stockList.reduce((sum: number, s: any) => sum + (s.currentStock || 0), 0);
  }, [stockList]);

  // Total dispatched count matching the selected date filter
  const dispatchedCount = useMemo(() => {
    const now = new Date();
    return dispatches.filter((d) => {
      const dDate = new Date(d.dispatchDate);
      if (dateFilter === 'D') return dDate.toDateString() === now.toDateString();
      if (dateFilter === 'W') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return dDate >= weekAgo;
      }
      if (dateFilter === 'M') {
        return dDate.getMonth() === now.getMonth() && dDate.getFullYear() === now.getFullYear();
      }
      if (dateFilter === 'Y') {
        return dDate.getFullYear() === now.getFullYear();
      }
      if (dateFilter === 'C' && customDate) {
        return dDate.toISOString().slice(0, 10) === customDate;
      }
      return true;
    }).length;
  }, [dispatches, dateFilter, customDate]);

  // Handle Save
  const handleCreate = async (formData: DispatchFormData) => {
    const totalAmount = formData.items.reduce((s, i) => s + i.totalAmount, 0);
    const amountPaid = formData.amountPaid;

    let paymentType: string = formData.paymentMode;
    if (formData.paymentStatus === 'Pending') {
      paymentType = amountPaid > 0 ? 'Partial' : 'Credit';
    }

    await createDispatchMutation.mutateAsync({
      client: formData.clientId,
      items: formData.items.map((i) => ({
        product: i.productId,
        quantitySets: i.quantitySets,
        pricePerSet: i.pricePerSet,
        totalAmount: i.totalAmount,
      })),
      totalAmount,
      amountPaid,
      paymentType,
      notes: `Payment: ${formData.paymentMode} (${formData.paymentStatus})`,
    } as any);

    setIsAddOpen(false);
  };

  return (
    <div className="shops-page-container">
      {/* ── HEADER ROW (MATCHING SHOP.PNG) ── */}
      <div className="sh-header-row">
        <div>
          <h1 className="sh-main-title">Shops</h1>
          <p className="sh-subtitle">Shops/Dispatched Management page...</p>
        </div>

        {/* Top KPI Cards from Shop.png */}
        <div className="sh-header-actions">
          {/* Callout Notice from sketch */}
          <div className="piece-set-callout">
            <Info size={14} className="callout-icon" />
            <span>
              1 set can have any number of dress piece like 1pes, 2pes, 3pes or custom and still consider 1 set
            </span>
          </div>

          {/* Available [ 38 ] KPI Badge */}
          <div className="kpi-card-sketch" id="kpi-shop-available">
            <div className="kpi-sketch-title">Available</div>
            <div className="kpi-sketch-val">{totalAvailableStock}</div>
          </div>

          {/* Dispatched [ D | 15 ] KPI Badge */}
          <div className="kpi-card-sketch dispatched-card" id="kpi-shop-dispatched">
            <div className="kpi-sketch-title">Dispatched</div>
            <div className="dispatched-val-row">
              <div className="date-filter-chips">
                {DATE_FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => setDateFilter(f)}
                    className={`date-chip ${dateFilter === f ? 'active' : ''}`}
                    title={DATE_FILTER_LABEL[f]}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="kpi-sketch-val">{dispatchedCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ROW: Search Bar, Custom date, Add Entry ── */}
      <div className="sh-controls-row">
        <div className="sh-search-box">
          <Search size={15} className="sh-search-icon" />
          <input
            id="sh-search-input"
            type="text"
            className="sh-search-input"
            placeholder="Search bar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="sh-date-and-add">
          {dateFilter === 'C' && (
            <input
              type="date"
              className="custom-date-input"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
            />
          )}

          <button
            id="btn-add-entry"
            className="btn btn-primary btn-add-entry"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus size={16} /> Add Entry
          </button>
        </div>
      </div>

      {/* ── SHOPS TABLE (MATCHING SHOP.PNG COLUMNS) ── */}
      <div className="sh-table-card">
        <table className="sh-table" id="shops-table">
          <thead>
            <tr>
              <th style={{ width: '22%' }}>Name</th>
              <th style={{ width: '18%' }}>Phone no.</th>
              <th style={{ width: '15%' }}>Pieces</th>
              <th style={{ width: '15%' }}>Payment</th>
              <th style={{ width: '12%' }}>Mode</th>
              <th style={{ width: '10%' }}>Bill</th>
              <th style={{ width: '8%', textAlign: 'center' }}>Edit</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="table-status-cell">
                  Loading dispatch history...
                </td>
              </tr>
            ) : dispatches.length === 0 ? (
              <tr>
                <td colSpan={7} className="table-status-cell">
                  No dispatches recorded. Click <strong>Add Entry</strong> to dispatch goods to a shop client.
                </td>
              </tr>
            ) : (
              dispatches.map((d) => {
                const client = d.client as any;
                const totalPieces =
                  d.items?.reduce((s: number, i: any) => s + (i.quantitySets || 0), 0) ?? 0;
                const clientName = typeof client === 'object' ? client.name || client.shopName : 'Shop Client';
                const clientPhone = typeof client === 'object' ? client.phone || '—' : '—';
                const paymentMode = d.paymentType === 'Cash' ? 'Cash' : 'Online';

                return (
                  <tr key={d._id} className="sh-table-row">
                    {/* Name */}
                    <td className="sh-name-cell">
                      <div className="sh-client-name">{clientName}</div>
                      <div className="sh-client-sub">{d.dispatchNumber}</div>
                    </td>

                    {/* Phone no. */}
                    <td className="sh-phone-cell">{clientPhone}</td>

                    {/* Pieces / Sets */}
                    <td className="sh-pieces-cell">
                      <span className="sh-pieces-val">{totalPieces}</span>
                    </td>

                    {/* Payment (Pending / Paid) */}
                    <td className="sh-payment-cell">
                      <span className={`sh-status-pill ${d.status === 'Paid' ? 'paid' : 'pending'}`}>
                        {d.status === 'Paid' ? 'Paid' : 'Pending'}
                      </span>
                    </td>

                    {/* Mode (Cash / Online) */}
                    <td className="sh-mode-cell">
                      <span className="sh-mode-badge">{paymentMode}</span>
                    </td>

                    {/* Bill */}
                    <td className="sh-bill-cell">
                      <span className="sh-bill-val">{d.totalAmount?.toLocaleString('en-IN')}</span>
                    </td>

                    {/* Edit: View Button */}
                    <td className="sh-action-cell" style={{ textAlign: 'center' }}>
                      <button
                        className="btn-view-pill"
                        id={`btn-view-${d._id}`}
                        onClick={() => setViewDispatch(d)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── ADD ENTRY MODAL ── */}
      {isAddOpen && (
        <AddDispatchModal
          onClose={() => setIsAddOpen(false)}
          onSave={handleCreate}
        />
      )}

      {/* ── VIEW DISPATCH MODAL (In View: [ Delete ] [ Edit ] [ Close ]) ── */}
      {viewDispatch && (
        <div className="sh-modal-overlay">
          <div className="sh-modal-card view-modal-card" id="modal-view-dispatch">
            <div className="sh-modal-header">
              <h2 className="sh-modal-title">Dispatch Details</h2>
              <button
                type="button"
                className="sh-modal-close-btn"
                onClick={() => setViewDispatch(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="view-modal-body">
              <div className="view-detail-row">
                <span className="view-label">Dispatch #:</span>
                <span className="view-val-badge">{viewDispatch.dispatchNumber}</span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Client Name:</span>
                <span className="view-val-bold">
                  {(viewDispatch.client as any)?.name || 'Client'}
                </span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Date:</span>
                <span className="view-val">{formatDate(viewDispatch.dispatchDate)}</span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Total Sets:</span>
                <span className="view-val-bold">
                  {viewDispatch.items?.reduce((s, i: any) => s + (i.quantitySets || 0), 0)} Sets
                </span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Total Bill:</span>
                <span className="view-val-price">Rs: {viewDispatch.totalAmount?.toLocaleString('en-IN')}</span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Amount Paid:</span>
                <span className="view-val">Rs: {viewDispatch.amountPaid?.toLocaleString('en-IN')}</span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Pending Amount:</span>
                <span className="view-val-pending">Rs: {viewDispatch.amountOutstanding?.toLocaleString('en-IN')}</span>
              </div>
              <div className="view-detail-row">
                <span className="view-label">Payment Status:</span>
                <span className={`sh-status-pill ${viewDispatch.status === 'Paid' ? 'paid' : 'pending'}`}>
                  {viewDispatch.status}
                </span>
              </div>
            </div>

            <div className="view-modal-footer">
              <button
                type="button"
                className="btn btn-ghost-pill"
                onClick={() => setViewDispatch(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .shops-page-container {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .sh-header-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1.25rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--clr-border);
        }

        .sh-main-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          letter-spacing: -0.02em;
          margin: 0;
        }

        .sh-subtitle {
          font-size: 0.8125rem;
          color: var(--clr-text-muted);
          margin-top: 0.25rem;
        }

        .sh-header-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .piece-set-callout {
          max-width: 240px;
          display: flex;
          align-items: flex-start;
          gap: 0.35rem;
          font-size: 0.6875rem;
          color: var(--clr-text-secondary);
          background: var(--clr-bg-elevated);
          padding: 0.45rem 0.65rem;
          border-radius: 8px;
          border: 1px solid var(--clr-border);
          line-height: 1.35;
        }
        .callout-icon {
          color: var(--clr-accent);
          flex-shrink: 0;
          margin-top: 1px;
        }

        .kpi-card-sketch {
          border: 2px solid var(--clr-border);
          border-radius: 12px;
          background: var(--clr-bg-card);
          padding: 0.45rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 90px;
        }

        .kpi-sketch-title {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--clr-text-secondary);
        }

        .kpi-sketch-val {
          font-size: 1.85rem;
          font-weight: 900;
          font-family: monospace;
          color: var(--clr-text-primary);
          line-height: 1.1;
        }

        .dispatched-card {
          min-width: 140px;
        }

        .dispatched-val-row {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }

        .date-filter-chips {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .date-chip {
          padding: 1px 4px;
          border-radius: 3px;
          font-size: 0.58rem;
          font-weight: 800;
          border: 1px solid var(--clr-border);
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
          cursor: pointer;
        }
        .date-chip.active {
          border-color: var(--clr-accent);
          background: var(--clr-accent);
          color: #fff;
        }

        .sh-controls-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .sh-search-box {
          position: relative;
          width: 100%;
          max-width: 360px;
          display: flex;
          align-items: center;
        }

        .sh-search-icon {
          position: absolute;
          left: 0.875rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .sh-search-input {
          width: 100%;
          height: 40px;
          padding: 0 1rem 0 2.4rem;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
        }

        .sh-date-and-add {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .custom-date-input {
          height: 40px;
          padding: 0 0.75rem;
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          background: var(--clr-bg-card);
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
        }

        .btn-add-entry {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.6rem 1.25rem;
          font-size: 0.875rem;
          font-weight: 700;
          border-radius: 10px;
        }

        /* Table Card */
        .sh-table-card {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 14px;
          overflow: hidden;
        }

        .sh-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }

        .sh-table th {
          background: var(--clr-bg-elevated);
          padding: 0.875rem 1rem;
          font-size: 0.75rem;
          font-weight: 800;
          color: var(--clr-text-secondary);
          border-bottom: 2px solid var(--clr-border);
          text-align: left;
        }

        .sh-table-row {
          border-bottom: 1px solid var(--clr-border);
        }
        .sh-table-row:hover {
          background: var(--clr-bg-elevated);
        }

        .sh-table td {
          padding: 0.875rem 1rem;
          vertical-align: middle;
        }

        .sh-client-name {
          font-weight: 700;
          color: var(--clr-text-primary);
        }
        .sh-client-sub {
          font-size: 0.72rem;
          color: var(--clr-text-muted);
          font-family: monospace;
        }

        .sh-phone-cell {
          font-size: 0.82rem;
          color: var(--clr-text-secondary);
          font-family: monospace;
        }

        .sh-pieces-val {
          font-weight: 800;
          font-family: monospace;
          font-size: 0.95rem;
        }

        .sh-status-pill {
          display: inline-block;
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 0.75rem;
          font-weight: 700;
        }
        .sh-status-pill.paid {
          background: rgba(22, 163, 74, 0.12);
          color: #16a34a;
        }
        .sh-status-pill.pending {
          background: rgba(217, 119, 6, 0.12);
          color: #d97706;
        }

        .sh-mode-badge {
          display: inline-block;
          border: 1.5px solid var(--clr-border);
          border-radius: 6px;
          padding: 2px 8px;
          font-size: 0.75rem;
          font-weight: 700;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
        }

        .sh-bill-val {
          font-weight: 900;
          font-family: monospace;
          font-size: 0.95rem;
          color: var(--clr-text-primary);
        }

        .btn-view-pill {
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          color: var(--clr-text-primary);
          padding: 0.25rem 0.875rem;
          border-radius: 99px;
          font-weight: 700;
          font-size: 0.75rem;
          cursor: pointer;
        }
        .btn-view-pill:hover {
          border-color: var(--clr-accent);
          color: var(--clr-accent);
        }

        .table-status-cell {
          text-align: center;
          padding: 2.5rem 1rem;
          color: var(--clr-text-muted);
        }

        /* View Modal */
        .view-modal-card {
          max-width: 420px;
        }
        .view-modal-body {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .view-detail-row {
          display: flex;
          justify-content: space-between;
          padding-bottom: 0.4rem;
          border-bottom: 1px dashed var(--clr-border);
        }
        .view-label {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          font-weight: 600;
        }
        .view-val-badge {
          font-family: monospace;
          font-weight: 800;
          font-size: 0.85rem;
          padding: 2px 6px;
          background: var(--clr-bg-elevated);
          border-radius: 6px;
        }
        .view-val-bold {
          font-weight: 700;
          color: var(--clr-text-primary);
        }
        .view-val {
          color: var(--clr-text-primary);
        }
        .view-val-price {
          font-weight: 800;
          font-family: monospace;
          color: var(--clr-accent);
        }
        .view-val-pending {
          font-weight: 800;
          font-family: monospace;
          color: #dc2626;
        }
        .view-modal-footer {
          padding: 0.75rem 1.25rem;
          display: flex;
          justify-content: flex-end;
          border-top: 1px solid var(--clr-border);
        }
        .btn-ghost-pill {
          background: none;
          border: none;
          color: var(--clr-text-secondary);
          padding: 0.4rem 0.85rem;
          border-radius: 8px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
