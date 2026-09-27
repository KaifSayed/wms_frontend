'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search, Plus, X, Eye, ChevronDown, Trash2, Edit2,
  ArrowLeftRight, AlertCircle, PackageCheck, User, Calendar, FileText, CheckCircle2,
} from 'lucide-react';
import {
  useGetGoodsReturns,
  useCreateGoodsReturn,
  useUpdateGoodsReturn,
  useDeleteGoodsReturn,
  GoodsReturn,
} from '../../../hooks/useGoodsReturn';
import { useGetClients } from '../../../hooks/useClients';
import { useGetProducts } from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { useGetDispatches } from '../../../hooks/useDispatches';
import { formatDate } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */
interface ReturnItem {
  productId: string;
  productName: string;
  productCode: string;
  quantitySets: number;
}

interface ReturnFormData {
  clientId: string;
  items: ReturnItem[];
  reason: 'Damage' | 'Leftovers';
  storedIn: 'Retail' | 'Inventory';
  notes: string;
}

const EMPTY_FORM: ReturnFormData = {
  clientId: '',
  items: [],
  reason: 'Damage',
  storedIn: 'Inventory',
  notes: '',
};

/* ------------------------------------------------------------------ */
/*  Main Goods Return Page                                            */
/* ------------------------------------------------------------------ */
export default function GoodsReturnPage() {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // Unified 3-Mode Modal State (Matching Warehouse Pattern)
  const [modalMode, setModalMode] = useState<'add' | 'view' | 'edit'>('add');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeReturn, setActiveReturn] = useState<GoodsReturn | null>(null);
  const [formData, setFormData] = useState<ReturnFormData>(EMPTY_FORM);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qtyInput, setQtyInput] = useState<number | ''>(1);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: returns = [], isLoading } = useGetGoodsReturns(search || undefined);
  const { data: clients = [] } = useGetClients();
  const { data: products = [] } = useGetProducts();
  const { data: stockList = [] } = useGetStock();
  const { data: dispatches = [] } = useGetDispatches();

  const createMutation = useCreateGoodsReturn();
  const updateMutation = useUpdateGoodsReturn();
  const deleteMutation = useDeleteGoodsReturn();

  const totalInventoryStock = useMemo(
    () => stockList.reduce((sum: number, s: any) => sum + (s.currentStock || 0), 0),
    [stockList]
  );
  const totalDispatched = useMemo(
    () => stockList.reduce((sum: number, s: any) => sum + (s.totalSetsDispatched || 0), 0),
    [stockList]
  );

  const sortedReturns = useMemo(() => {
    const copy = [...returns];
    return copy.sort((a, b) => {
      const da = new Date(a.returnDate).getTime();
      const db = new Date(b.returnDate).getTime();
      return sortBy === 'newest' ? db - da : da - db;
    });
  }, [returns, sortBy]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Stock Map for product availability
  const stockMap = useMemo(() => {
    const m: Record<string, number> = {};
    stockList.forEach((s: any) => { m[s.product?._id ?? s.product] = s.currentStock ?? 0; });
    return m;
  }, [stockList]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setActiveReturn(null);
    setFormData(EMPTY_FORM);
    setSelectedProductId('');
    setQtyInput(1);
    setModalMode('add');
    setIsModalOpen(true);
  };

  // Open View Modal
  const handleOpenView = (ret: GoodsReturn) => {
    setActiveReturn(ret);
    const clientId = typeof ret.client === 'object' && ret.client ? ret.client._id : String(ret.client);
    const items: ReturnItem[] = (ret.items || []).map((i) => {
      const prodObj = (typeof i.product === 'object' && i.product)
        ? (i.product as any)
        : products.find((pr) => pr._id === String(i.product));
      return {
        productId: prodObj ? prodObj._id : String(i.product),
        productName: prodObj?.name || 'Product',
        productCode: prodObj?.productCode || '',
        quantitySets: i.quantitySets,
      };
    });

    setFormData({
      clientId,
      items,
      reason: ret.reason || 'Damage',
      storedIn: ret.storedIn || 'Inventory',
      notes: ret.notes || '',
    });
    setModalMode('view');
    setIsModalOpen(true);
  };

  // Switch to Edit Mode
  const handleSwitchToEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setModalMode('edit');
  };

  // Cancel Edit Mode
  const handleCancelEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (activeReturn) {
      handleOpenView(activeReturn);
    } else {
      setModalMode('view');
    }
  };

  // Close Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveReturn(null);
    setFormData(EMPTY_FORM);
    setSelectedProductId('');
    setQtyInput(1);
  };

  // Add Item to Return List
  const handleAddItem = () => {
    if (!selectedProductId) return;
    const prod = products.find((p) => p._id === selectedProductId);
    if (!prod) return;
    const effectiveQty = typeof qtyInput === 'number' ? qtyInput : (Number(qtyInput) || 1);

    const existingIdx = formData.items.findIndex((it) => it.productId === prod._id);
    if (existingIdx >= 0) {
      const updated = [...formData.items];
      updated[existingIdx].quantitySets += effectiveQty;
      setFormData({ ...formData, items: updated });
    } else {
      setFormData({
        ...formData,
        items: [
          ...formData.items,
          {
            productId: prod._id,
            productName: prod.name,
            productCode: prod.productCode,
            quantitySets: effectiveQty,
          },
        ],
      });
    }
    setSelectedProductId('');
    setQtyInput(1);
  };

  // Remove Item from Return List
  const handleRemoveItem = (idx: number) => {
    setFormData({ ...formData, items: formData.items.filter((_, i) => i !== idx) });
  };

  // Save Return (Create or Update)
  const handleSaveReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientId || formData.items.length === 0) return;

    setIsSaving(true);
    try {
      if (modalMode === 'edit' && activeReturn) {
        await updateMutation.mutateAsync({
          id: activeReturn._id,
          payload: {
            reason: formData.reason,
            notes: formData.notes,
            storedIn: formData.storedIn,
          },
        });
      } else {
        await createMutation.mutateAsync({
          client: formData.clientId,
          items: formData.items.map((i) => ({ product: i.productId, quantitySets: i.quantitySets })),
          reason: formData.reason,
          storedIn: formData.storedIn,
          notes: formData.notes,
        });
      }
      handleCloseModal();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to save return');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Return
  const handleDeleteReturn = async () => {
    if (!activeReturn) return;
    if (!confirm(`Delete return record "${activeReturn.returnNumber}"? This will reverse any warehouse stock adjustments.`)) return;

    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync(activeReturn._id);
      handleCloseModal();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to delete return');
    } finally {
      setIsDeleting(false);
    }
  };

  const isReadOnly = modalMode === 'view';
  const selectedClient = clients.find((c) => c._id === formData.clientId);

  const SORT_LABELS: Record<string, string> = {
    newest: 'Newest First',
    oldest: 'Oldest First',
  };

  return (
    <div className="gr-page-container">

      {/* ── HEADER ── */}
      <div className="gr-header-row">
        <div className="gr-header-text">
          <h1 className="gr-main-title">Goods Return</h1>
          <p className="gr-subtitle">
            Products returned from shops — damage, leftovers, and inventory replenishment.
          </p>
        </div>

        <div className="gr-header-kpis">
          {/* Dispatched KPI */}
          <div className="gr-kpi-card" id="kpi-gr-dispatched">
            <div className="gr-kpi-label">Dispatched</div>
            <div className="gr-kpi-number">{isLoading ? '—' : totalDispatched}</div>
            <div className="gr-kpi-sub">Sets Sent Out</div>
          </div>
          {/* Inventory KPI */}
          <div className="gr-kpi-card gr-kpi-card--inventory" id="kpi-gr-inventory">
            <div className="gr-kpi-label gr-kpi-label--inv">In Inventory</div>
            <div className="gr-kpi-number">{isLoading ? '—' : totalInventoryStock}</div>
            <div className="gr-kpi-sub">Sets Available</div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ROW ── */}
      <div className="gr-controls-row">
        {/* Search */}
        <div className="gr-search-box" id="gr-search-container">
          <Search size={14} className="gr-search-icon" />
          <input
            id="gr-search-input"
            type="text"
            className="gr-search-input"
            placeholder="Search by client name, return number, reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="gr-search-clear" onClick={() => setSearch('')} type="button">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="gr-controls-right">
          {/* Sort Dropdown */}
          <div className="gr-sort-box" ref={sortRef}>
            <button
              type="button"
              className="gr-sort-btn"
              onClick={() => setIsSortOpen((v) => !v)}
              id="gr-sort-toggle"
            >
              <span className="gr-sort-label">Sort:</span>
              <span className="gr-sort-val">{SORT_LABELS[sortBy]}</span>
              <ChevronDown size={13} className={`gr-chevron ${isSortOpen ? 'open' : ''}`} />
            </button>
            {isSortOpen && (
              <div className="gr-sort-dropdown">
                <button
                  type="button"
                  className={`gr-sort-item ${sortBy === 'newest' ? 'active' : ''}`}
                  onClick={() => { setSortBy('newest'); setIsSortOpen(false); }}
                >
                  Newest First
                </button>
                <button
                  type="button"
                  className={`gr-sort-item ${sortBy === 'oldest' ? 'active' : ''}`}
                  onClick={() => { setSortBy('oldest'); setIsSortOpen(false); }}
                >
                  Oldest First
                </button>
              </div>
            )}
          </div>

          {/* Add Return Button */}
          <button
            id="btn-add-return"
            className="btn btn-primary gr-btn-add"
            onClick={handleOpenAdd}
          >
            <Plus size={15} /> Add Return
          </button>
        </div>
      </div>

      {/* ── TABLE CARD ── */}
      <div className="gr-table-card">
        <div className="gr-table-scroll">
          <table className="gr-table" id="goods-returns-table">
            <thead>
              <tr>
                <th style={{ width: '13%' }}>Return #</th>
                <th style={{ width: '22%' }}>Client</th>
                <th style={{ width: '26%' }}>Items Returned</th>
                <th style={{ width: '13%' }}>Reason</th>
                <th style={{ width: '13%' }}>Storage</th>
                <th style={{ width: '13%' }}>Date</th>
                <th style={{ width: '8%', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="gr-status-cell">Loading returns...</td>
                </tr>
              ) : sortedReturns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="gr-status-cell">
                    <div className="gr-empty-state">
                      <ArrowLeftRight size={32} style={{ opacity: 0.35, marginBottom: '0.75rem' }} />
                      <p>No goods returns logged yet.</p>
                      <p className="gr-empty-sub">Click <strong>Add Return</strong> to record returned stock.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedReturns.map((r) => {
                  const clientName = typeof r.client === 'object' && r.client ? r.client.name || r.client.shopName : '—';
                  const shopName = typeof r.client === 'object' && r.client ? r.client.shopName : undefined;
                  const totalSets = (r.items || []).reduce((s, i) => s + (Number(i.quantitySets) || 0), 0);

                  return (
                    <tr key={r._id} className="gr-table-row">
                      {/* 1. Return # */}
                      <td>
                        <span className="gr-return-num">{r.returnNumber}</span>
                      </td>

                      {/* 2. Client */}
                      <td>
                        <div className="gr-client-name">{clientName}</div>
                        {shopName && shopName !== clientName && (
                          <div className="gr-shop-sub">{shopName}</div>
                        )}
                      </td>

                      {/* 3. Items Returned */}
                      <td>
                        <div className="gr-items-cell">
                          <span className="gr-sets-count-badge">
                            {totalSets} sets
                          </span>
                          <span className="gr-items-snippet">
                            {(r.items || [])
                              .map((it) => {
                                const p = typeof it.product === 'object' ? it.product : products.find((pr) => pr._id === String(it.product));
                                return `${it.quantitySets}× ${p?.name || 'Product'}`;
                              })
                              .join(', ')}
                          </span>
                        </div>
                      </td>

                      {/* 4. Reason */}
                      <td>
                        <span className={`gr-reason-badge ${r.reason === 'Damage' ? 'damage' : 'leftovers'}`}>
                          {r.reason}
                        </span>
                      </td>

                      {/* 5. Storage */}
                      <td>
                        <span className="gr-storage-badge">
                          <PackageCheck size={11} /> Warehouse Inventory
                        </span>
                      </td>

                      {/* 6. Date */}
                      <td className="gr-date-cell">{formatDate(r.returnDate)}</td>

                      {/* 7. Action */}
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn-view-pill"
                          id={`btn-view-return-${r._id}`}
                          onClick={() => handleOpenView(r)}
                          title="View return details"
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
      </div>

      {/* ── MODAL (ADD, VIEW, EDIT - EXACT WAREHOUSE PATTERN) ── */}
      {isModalOpen && (
        <div className="gr-modal-overlay">
          <div className="gr-modal-card" id="modal-return-form">

            {/* ── Pinned Header ── */}
            <div className="gr-modal-header">
              <div className="gr-modal-header-left">
                <ArrowLeftRight size={16} className="gr-modal-icon" />
                <h2 className="gr-modal-title">
                  {modalMode === 'add'
                    ? 'Add Return Entry'
                    : modalMode === 'edit'
                    ? `Edit Return (${activeReturn?.returnNumber || ''})`
                    : `Return Details`}
                </h2>
                {modalMode === 'view' && <span className="gr-mode-badge view-badge">VIEW</span>}
                {modalMode === 'edit' && <span className="gr-mode-badge edit-badge">EDIT</span>}
              </div>
              <button
                type="button"
                className="gr-modal-close-btn"
                onClick={handleCloseModal}
                id="btn-close-modal"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Scrollable Body as Form ── */}
            <form id="gr-return-form" onSubmit={handleSaveReturn} className="gr-modal-body">

              {/* View/Edit metadata banner */}
              {activeReturn && modalMode !== 'add' && (
                <div className="gr-return-code-row">
                  <div className="gr-code-left">
                    <span className="gr-code-label">Return #:</span>
                    <span className="gr-code-val">{activeReturn.returnNumber}</span>
                  </div>
                  <span className="gr-date-val">{formatDate(activeReturn.returnDate)}</span>
                </div>
              )}

              {/* 1. Client */}
              <div className="gr-form-field">
                <label className="gr-form-label">Client *</label>
                {isReadOnly ? (
                  <div className="gr-read-client-card">
                    <User size={15} className="gr-client-icon" />
                    <div className="gr-client-details">
                      <span className="gr-client-main-name">
                        {typeof activeReturn?.client === 'object' && activeReturn?.client
                          ? activeReturn.client.name || activeReturn.client.shopName
                          : selectedClient?.name || '—'}
                      </span>
                      {typeof activeReturn?.client === 'object' && activeReturn?.client?.shopName && (
                        <span className="gr-client-sub-name">{activeReturn.client.shopName}</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="gr-select-wrap">
                    <select
                      className="gr-modal-input"
                      value={formData.clientId}
                      onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                      required
                      id="gr-select-client"
                    >
                      <option value="">Select Client...</option>
                      {clients.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}{c.shopName ? ` — ${c.shopName}` : ''}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="gr-select-icon" />
                  </div>
                )}
              </div>

              {/* 2. Product Picker (Only in Add or Edit Mode) */}
              {!isReadOnly && (
                <div className="gr-form-field">
                  <label className="gr-form-label">Add Product to Return</label>
                  <div className="gr-product-picker-row">
                    <div className="gr-select-wrap" style={{ flex: 1 }}>
                      <select
                        className="gr-modal-input"
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        id="gr-select-product"
                      >
                        <option value="">Select Product...</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            [{p.productCode}] {p.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="gr-select-icon" />
                    </div>
                    <div className="gr-qty-wrap">
                      <input
                        type="number"
                        className="gr-modal-input gr-qty-input"
                        min={1}
                        placeholder="1"
                        value={qtyInput}
                        onChange={(e) => setQtyInput(e.target.value === '' ? '' : Math.max(1, Number(e.target.value)))}
                        id="gr-input-qty"
                      />
                      <span className="gr-qty-unit">sets</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary gr-add-btn"
                      onClick={handleAddItem}
                      disabled={!selectedProductId}
                      id="gr-btn-add-item"
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              )}

              {/* 3. Returned Products List Card (Completely unclipped, full presentation) */}
              {formData.items.length > 0 && (
                <div className="gr-items-card">
                  <div className="gr-items-header">
                    <span>Returned Products:</span>
                    <span className="gr-items-summary-pill">
                      {formData.items.reduce((s, i) => s + (Number(i.quantitySets) || 0), 0)} Sets Total
                    </span>
                  </div>
                  <div className="gr-items-list">
                    {formData.items.map((item, idx) => (
                      <div key={idx} className="gr-item-row">
                        <div className="gr-item-info">
                          <span className="gr-item-code">{item.productCode || 'PRD'}</span>
                          <span className="gr-item-name">{item.productName}</span>
                        </div>
                        <div className="gr-item-actions">
                          <span className="gr-item-qty-pill">{item.quantitySets} sets</span>
                          {!isReadOnly && (
                            <button
                              type="button"
                              className="gr-item-remove-btn"
                              onClick={() => handleRemoveItem(idx)}
                              title="Remove item"
                            >
                              <X size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Reason for Return */}
              <div className="gr-form-field">
                <label className="gr-form-label">Reason for Return</label>
                {isReadOnly ? (
                  <div className="gr-view-reason-card">
                    {formData.reason === 'Damage' ? (
                      <div className="gr-reason-display damage">
                        <AlertCircle size={15} />
                        <div>
                          <strong>Damage</strong>
                          <span className="gr-reason-sub">Defective or damaged fabric/stitching</span>
                        </div>
                      </div>
                    ) : (
                      <div className="gr-reason-display leftovers">
                        <PackageCheck size={15} />
                        <div>
                          <strong>Leftovers</strong>
                          <span className="gr-reason-sub">Surplus or unsold inventory returned</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="gr-toggle-row">
                    {(['Damage', 'Leftovers'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        className={`gr-toggle-btn ${formData.reason === r ? 'active' : ''} ${r === 'Damage' ? 'danger' : ''}`}
                        onClick={() => setFormData({ ...formData, reason: r })}
                        id={`gr-reason-${r.toLowerCase()}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Storage Destination */}
              <div className="gr-form-field">
                <label className="gr-form-label">Storage Destination</label>
                <div className="gr-storage-banner">
                  <div className="gr-storage-banner-title">
                    <CheckCircle2 size={15} className="gr-check-icon" />
                    <span>Warehouse Inventory (Restocked)</span>
                  </div>
                  <p className="gr-storage-banner-desc">
                    All returned sets (both Damage & Leftovers) are automatically restocked into warehouse inventory.
                  </p>
                </div>
              </div>

              {/* 6. Notes */}
              <div className="gr-form-field">
                <label className="gr-form-label">Notes (Optional)</label>
                {isReadOnly ? (
                  <div className="gr-read-notes">
                    {formData.notes ? formData.notes : <span className="gr-empty-note">No additional notes provided.</span>}
                  </div>
                ) : (
                  <textarea
                    className="gr-modal-textarea"
                    rows={2}
                    placeholder="Add any notes about the return..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    id="gr-input-notes"
                  />
                )}
              </div>

            </form>

            {/* ── Pinned Footer (Fixed Outside Form, Matching Warehouse Template) ── */}
            <div className="gr-modal-footer">
              {modalMode === 'view' ? (
                // In View Mode: [ Delete ] [ Close ] [ Edit ]
                <>
                  <button
                    key="btn-view-delete"
                    type="button"
                    className="btn-danger-pill"
                    onClick={handleDeleteReturn}
                    disabled={isDeleting}
                    id="gr-btn-delete"
                  >
                    <Trash2 size={13} /> {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                  <button
                    key="btn-view-close"
                    type="button"
                    className="btn btn-ghost gr-footer-btn"
                    onClick={handleCloseModal}
                    id="gr-btn-close-view"
                  >
                    Close
                  </button>
                  <button
                    key="btn-view-edit"
                    type="button"
                    className="btn btn-primary gr-footer-btn"
                    onClick={handleSwitchToEdit}
                    id="gr-btn-edit"
                  >
                    <Edit2 size={13} /> Edit
                  </button>
                </>
              ) : modalMode === 'edit' ? (
                // In Edit Mode: [ Delete ] [ Cancel ] [ Save Changes ]
                <>
                  <button
                    key="btn-edit-delete"
                    type="button"
                    className="btn-danger-pill"
                    onClick={handleDeleteReturn}
                    disabled={isDeleting}
                    style={{ marginRight: 'auto' }}
                    id="gr-btn-delete-edit"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                  <button
                    key="btn-edit-cancel"
                    type="button"
                    className="btn btn-ghost gr-footer-btn"
                    onClick={handleCancelEdit}
                    id="gr-btn-cancel-edit"
                  >
                    Cancel
                  </button>
                  <button
                    key="btn-edit-save"
                    type="submit"
                    form="gr-return-form"
                    className="btn btn-primary gr-footer-btn"
                    disabled={isSaving || formData.items.length === 0 || !formData.clientId}
                    id="gr-btn-save-edit"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                // In Add Mode: [ Close ] [ Add Return ]
                <>
                  <button
                    key="btn-add-close"
                    type="button"
                    className="btn btn-ghost gr-footer-btn"
                    onClick={handleCloseModal}
                    id="gr-btn-cancel-add"
                  >
                    Close
                  </button>
                  <button
                    key="btn-add-save"
                    type="submit"
                    form="gr-return-form"
                    className="btn btn-primary gr-footer-btn"
                    disabled={isSaving || formData.items.length === 0 || !formData.clientId}
                    id="gr-btn-save"
                  >
                    {isSaving ? 'Saving...' : 'Save Return'}
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      )}

      <style jsx>{`
        .gr-page-container {
          display: flex; flex-direction: column; gap: 1.25rem;
        }

        /* ── Header ── */
        .gr-header-row {
          display: flex; flex-wrap: wrap; align-items: flex-start;
          justify-content: space-between; gap: 1.25rem;
          padding-bottom: 1.25rem; border-bottom: 1px solid var(--clr-border);
        }
        .gr-main-title {
          font-size: 1.75rem; font-weight: 800; color: var(--clr-text-primary);
          letter-spacing: -0.02em; margin: 0;
        }
        .gr-subtitle {
          font-size: 0.8125rem; color: var(--clr-text-muted); margin-top: 0.25rem;
        }
        .gr-header-kpis {
          display: flex; align-items: stretch; gap: 0.75rem; flex-wrap: wrap;
        }
        .gr-kpi-card {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          background: linear-gradient(135deg, rgba(79,70,229,0.08), rgba(99,102,241,0.03));
          border: 1.5px solid rgba(79,70,229,0.3); border-radius: 12px;
          padding: 0.5rem 1.25rem; min-width: 140px;
          box-shadow: 0 2px 8px rgba(79,70,229,0.06);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .gr-kpi-card:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(79,70,229,0.14); }
        .gr-kpi-card--inventory {
          background: linear-gradient(135deg, rgba(16,185,129,0.08), rgba(5,150,105,0.03));
          border-color: rgba(16,185,129,0.3);
          box-shadow: 0 2px 8px rgba(16,185,129,0.06);
        }
        .gr-kpi-card--inventory:hover { box-shadow: 0 4px 14px rgba(16,185,129,0.14); }
        .gr-kpi-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-accent); }
        .gr-kpi-label--inv { color: #10b981; }
        .gr-kpi-number { font-size: 1.5rem; font-weight: 900; line-height: 1.1; color: var(--clr-text-primary); font-family: monospace; }
        .gr-kpi-sub { font-size: 0.6875rem; font-weight: 600; color: var(--clr-text-muted); }

        /* ── Controls Row ── */
        .gr-controls-row {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 0.75rem;
        }
        .gr-search-box {
          position: relative; display: flex; align-items: center;
          flex: 1; max-width: 400px;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);
          transition: border-color 150ms ease;
        }
        .gr-search-box:focus-within { border-color: var(--clr-accent); }
        .gr-search-icon { position: absolute; left: 0.875rem; color: var(--clr-text-muted); pointer-events: none; }
        .gr-search-input {
          width: 100%; height: 40px; padding: 0 2.5rem 0 2.5rem;
          background: transparent; border: none; font-size: 0.875rem;
          color: var(--clr-text-primary); outline: none;
        }
        .gr-search-clear {
          position: absolute; right: 0.75rem; background: none; border: none;
          color: var(--clr-text-muted); cursor: pointer; padding: 2px;
        }
        .gr-controls-right { display: flex; align-items: center; gap: 0.75rem; }
        .gr-sort-box { position: relative; }
        .gr-sort-btn {
          display: flex; align-items: center; gap: 0.4rem; height: 40px;
          padding: 0 0.95rem; background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
          color: var(--clr-text-primary); font-size: 0.8125rem; font-weight: 600;
          cursor: pointer; white-space: nowrap; transition: border-color 120ms ease;
        }
        .gr-sort-btn:hover { border-color: var(--clr-accent); }
        .gr-sort-label { color: var(--clr-text-muted); }
        .gr-sort-val { font-weight: 700; color: var(--clr-text-primary); }
        .gr-chevron { color: var(--clr-text-muted); transition: transform 150ms ease; }
        .gr-chevron.open { transform: rotate(180deg); }
        .gr-sort-dropdown {
          position: absolute; top: calc(100% + 4px); right: 0; z-index: 50;
          min-width: 150px; background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15); padding: 0.35rem;
          display: flex; flex-direction: column; gap: 2px;
        }
        .gr-sort-item {
          padding: 0.45rem 0.65rem; background: none; border: none; border-radius: 6px;
          color: var(--clr-text-primary); font-size: 0.8125rem; cursor: pointer; text-align: left;
        }
        .gr-sort-item:hover { background: var(--clr-bg-elevated); }
        .gr-sort-item.active { background: rgba(79,70,229,0.1); color: var(--clr-accent); font-weight: 700; }
        .gr-btn-add {
          display: flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1.25rem;
          font-weight: 700; border-radius: 10px; white-space: nowrap;
        }

        /* ── Table ── */
        .gr-table-card {
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.04);
        }
        .gr-table-scroll { width: 100%; overflow-x: auto; }
        .gr-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; text-align: left; }
        .gr-table thead th {
          background: var(--clr-bg-elevated); padding: 0.875rem 1rem;
          font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
          letter-spacing: 0.05em; color: var(--clr-text-secondary);
          border-bottom: 1.5px solid var(--clr-border); white-space: nowrap;
        }
        .gr-table-row { border-bottom: 1px solid var(--clr-border); transition: background 100ms ease; }
        .gr-table-row:hover { background: var(--clr-bg-elevated); }
        .gr-table td { padding: 0.875rem 1rem; vertical-align: middle; }
        .gr-return-num { font-family: monospace; font-weight: 800; font-size: 0.875rem; color: var(--clr-accent); }
        .gr-client-name { font-weight: 700; color: var(--clr-text-primary); }
        .gr-shop-sub { font-size: 0.72rem; color: var(--clr-text-muted); margin-top: 2px; }
        .gr-items-cell { display: flex; flex-direction: column; gap: 2px; }
        .gr-sets-count-badge {
          display: inline-block; width: fit-content; font-size: 0.72rem; font-weight: 800;
          font-family: monospace; background: rgba(79,70,229,0.1); color: var(--clr-accent);
          padding: 1px 6px; border-radius: 4px;
        }
        .gr-items-snippet {
          font-size: 0.78rem; color: var(--clr-text-secondary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 260px;
        }
        .gr-reason-badge {
          display: inline-block; font-size: 0.75rem; font-weight: 700;
          padding: 2px 8px; border-radius: 6px;
        }
        .gr-reason-badge.damage { background: rgba(220,38,38,0.1); color: #dc2626; border: 1px solid rgba(220,38,38,0.25); }
        .gr-reason-badge.leftovers { background: rgba(245,158,11,0.1); color: #d97706; border: 1px solid rgba(245,158,11,0.25); }
        .gr-storage-badge {
          display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 700;
          background: rgba(16,185,129,0.1); color: #10b981; border: 1px solid rgba(16,185,129,0.25);
          padding: 2px 7px; border-radius: 5px;
        }
        .gr-date-cell { font-size: 0.82rem; color: var(--clr-text-secondary); white-space: nowrap; }
        .gr-status-cell { text-align: center; padding: 2.5rem 1rem; color: var(--clr-text-muted); }
        .gr-empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }
        .gr-empty-sub { font-size: 0.8rem; color: var(--clr-text-muted); }
        .btn-view-pill {
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          color: var(--clr-text-primary); padding: 0.25rem 0.875rem;
          border-radius: 99px; font-weight: 700; font-size: 0.75rem; cursor: pointer;
          transition: all 120ms ease;
        }
        .btn-view-pill:hover { border-color: var(--clr-accent); color: var(--clr-accent); }

        /* ── Modal Dialog ── */
        .gr-modal-overlay {
          position: fixed; inset: 0; z-index: 70;
          background: rgba(0, 0, 0, 0.65); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .gr-modal-card {
          width: 100%; max-width: 520px; max-height: 90vh;
          display: flex; flex-direction: column; overflow: hidden;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 18px; box-shadow: 0 16px 40px rgba(0,0,0,0.22);
        }
        .gr-modal-header {
          flex-shrink: 0; display: flex; align-items: center; justify-content: space-between;
          padding: 1.1rem 1.25rem; border-bottom: 1px solid var(--clr-border);
          background: var(--clr-bg-card); z-index: 2;
        }
        .gr-modal-header-left { display: flex; align-items: center; gap: 0.5rem; }
        .gr-modal-icon { color: var(--clr-accent); }
        .gr-modal-title { font-size: 1.1rem; font-weight: 800; color: var(--clr-text-primary); margin: 0; }
        .gr-mode-badge { font-size: 0.6875rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; }
        .view-badge { background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); color: var(--clr-text-muted); }
        .edit-badge { background: rgba(79,70,229,0.12); border: 1px solid var(--clr-accent); color: var(--clr-accent); }
        .gr-modal-close-btn {
          background: none; border: none; color: var(--clr-text-muted);
          cursor: pointer; padding: 4px; display: flex; align-items: center; border-radius: 6px;
        }
        .gr-modal-close-btn:hover { color: var(--clr-text-primary); background: var(--clr-bg-elevated); }

        /* ── Scrollable Modal Body ── */
        .gr-modal-body {
          flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
          padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;
          scrollbar-width: thin; scrollbar-color: var(--clr-border) transparent;
        }
        .gr-modal-body::-webkit-scrollbar { width: 6px; }
        .gr-modal-body::-webkit-scrollbar-track { background: transparent; margin: 6px 0; }
        .gr-modal-body::-webkit-scrollbar-thumb { background: var(--clr-border); border-radius: 99px; }

        /* Direct children must not flex-shrink to prevent collapsing */
        .gr-return-code-row,
        .gr-form-field,
        .gr-items-card {
          flex-shrink: 0;
        }

        .gr-return-code-row {
          display: flex; align-items: center; justify-content: space-between;
          background: var(--clr-bg-elevated); padding: 0.65rem 0.9rem;
          border-radius: 10px; border: 1px solid var(--clr-border);
        }
        .gr-code-left { display: flex; align-items: center; gap: 0.4rem; }
        .gr-code-label { font-size: 0.75rem; color: var(--clr-text-muted); font-weight: 600; }
        .gr-code-val { font-family: monospace; font-weight: 800; font-size: 0.9rem; color: var(--clr-text-primary); }
        .gr-date-val { font-size: 0.78rem; color: var(--clr-text-muted); }

        .gr-form-field { display: flex; flex-direction: column; gap: 0.35rem; }
        .gr-form-label { font-size: 0.75rem; font-weight: 700; color: var(--clr-text-secondary); }

        .gr-modal-input {
          width: 100%; height: 42px; background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border); border-radius: 8px;
          padding: 0 0.875rem; font-size: 0.875rem; color: var(--clr-text-primary);
          outline: none; font-family: inherit; appearance: none;
        }
        .gr-modal-input:focus { border-color: var(--clr-accent); }
        .gr-modal-textarea {
          width: 100%; background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border); border-radius: 8px;
          padding: 0.65rem 0.875rem; font-size: 0.875rem;
          color: var(--clr-text-primary); outline: none; font-family: inherit; resize: none;
        }
        .gr-modal-textarea:focus { border-color: var(--clr-accent); }

        .gr-read-client-card {
          display: flex; align-items: center; gap: 0.75rem; padding: 0.7rem 0.9rem;
          background: var(--clr-bg-base); border: 1.5px solid var(--clr-border); border-radius: 10px;
        }
        .gr-client-icon { color: var(--clr-accent); flex-shrink: 0; }
        .gr-client-details { display: flex; flex-direction: column; }
        .gr-client-main-name { font-weight: 700; font-size: 0.875rem; color: var(--clr-text-primary); }
        .gr-client-sub-name { font-size: 0.75rem; color: var(--clr-text-muted); }

        .gr-select-wrap { position: relative; display: flex; align-items: center; }
        .gr-select-icon { position: absolute; right: 0.75rem; color: var(--clr-text-muted); pointer-events: none; }
        .gr-product-picker-row { display: flex; gap: 0.5rem; align-items: center; }
        .gr-qty-wrap { position: relative; width: 90px; display: flex; align-items: center; }
        .gr-qty-input { padding-right: 2.2rem; text-align: center; font-weight: 700; font-family: monospace; }
        .gr-qty-unit { position: absolute; right: 0.5rem; font-size: 0.65rem; color: var(--clr-text-muted); font-weight: 600; pointer-events: none; }
        .gr-add-btn { white-space: nowrap; height: 42px; padding: 0 0.85rem; display: flex; align-items: center; gap: 0.25rem; border-radius: 8px; }

        /* ── Returned Products Card (Robust, Unclipped Layout) ── */
        .gr-items-card {
          border: 1.5px solid var(--clr-border); border-radius: 12px;
          background: var(--clr-bg-elevated); overflow: hidden;
          box-shadow: 0 2px 8px rgba(0,0,0,0.02);
        }
        .gr-items-header {
          display: flex; align-items: center; justify-content: space-between;
          font-size: 0.72rem; font-weight: 800; padding: 0.55rem 0.85rem;
          background: var(--clr-bg-card); border-bottom: 1px solid var(--clr-border);
          color: var(--clr-text-secondary); text-transform: uppercase; letter-spacing: 0.05em;
        }
        .gr-items-summary-pill {
          background: rgba(79,70,229,0.1); color: var(--clr-accent);
          font-weight: 800; font-size: 0.72rem; padding: 2px 8px; border-radius: 6px;
        }
        .gr-items-list { display: flex; flex-direction: column; }
        .gr-item-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.65rem 0.85rem; min-height: 48px; gap: 0.75rem;
          border-bottom: 1px dashed var(--clr-border); background: var(--clr-bg-elevated);
        }
        .gr-item-row:last-child { border-bottom: none; }
        .gr-item-info {
          display: flex; align-items: center; gap: 0.6rem;
          flex: 1; min-width: 0;
        }
        .gr-item-code {
          flex-shrink: 0; font-family: monospace; font-size: 0.75rem; font-weight: 800;
          background: var(--clr-bg-card); border: 1px solid var(--clr-border);
          padding: 2px 6px; border-radius: 5px; color: var(--clr-text-secondary);
        }
        .gr-item-name {
          font-weight: 700; font-size: 0.85rem; color: var(--clr-text-primary);
          line-height: 1.3; word-break: break-word;
        }
        .gr-item-actions {
          flex-shrink: 0; display: flex; align-items: center; gap: 0.5rem;
        }
        .gr-item-qty-pill {
          background: rgba(79,70,229,0.12); border: 1px solid rgba(79,70,229,0.25);
          color: var(--clr-accent); font-weight: 800; font-size: 0.78rem;
          padding: 3px 9px; border-radius: 6px; font-family: monospace; white-space: nowrap;
        }
        .gr-item-remove-btn {
          background: none; border: none; color: var(--clr-text-muted);
          cursor: pointer; padding: 3px; display: flex; align-items: center; border-radius: 4px;
        }
        .gr-item-remove-btn:hover { color: #dc2626; background: rgba(220,38,38,0.1); }

        /* ── Reason Presentation ── */
        .gr-view-reason-card {
          padding: 0.65rem 0.9rem; background: var(--clr-bg-base);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
        }
        .gr-reason-display { display: flex; align-items: center; gap: 0.65rem; }
        .gr-reason-display.damage { color: #dc2626; }
        .gr-reason-display.leftovers { color: #d97706; }
        .gr-reason-sub { display: block; font-size: 0.72rem; color: var(--clr-text-muted); font-weight: normal; margin-top: 1px; }

        .gr-toggle-row { display: flex; gap: 0.5rem; }
        .gr-toggle-btn {
          flex: 1; height: 38px; border: 1.5px solid var(--clr-border); border-radius: 8px;
          background: var(--clr-bg-elevated); color: var(--clr-text-secondary);
          font-weight: 700; font-size: 0.8125rem; cursor: pointer; transition: all 120ms ease;
        }
        .gr-toggle-btn:hover:not(:disabled) { border-color: var(--clr-accent); color: var(--clr-accent); }
        .gr-toggle-btn.active { border-color: var(--clr-accent); background: rgba(79,70,229,0.1); color: var(--clr-accent); }
        .gr-toggle-btn.active.danger { border-color: #dc2626; background: rgba(220,38,38,0.08); color: #dc2626; }
        .gr-toggle-btn:disabled { opacity: 0.85; cursor: default; }

        /* ── Storage Destination Banner ── */
        .gr-storage-banner {
          background: linear-gradient(135deg, rgba(16,185,129,0.08), rgba(5,150,105,0.03));
          border: 1.5px solid rgba(16,185,129,0.25); border-radius: 10px;
          padding: 0.75rem 0.95rem; display: flex; flex-direction: column; gap: 0.25rem;
        }
        .gr-storage-banner-title {
          display: flex; align-items: center; gap: 0.4rem; font-weight: 800;
          font-size: 0.85rem; color: #059669;
        }
        .gr-check-icon { color: #10b981; flex-shrink: 0; }
        .gr-storage-banner-desc { font-size: 0.75rem; color: var(--clr-text-secondary); margin: 0; line-height: 1.4; }

        .gr-read-notes {
          padding: 0.65rem 0.9rem; background: var(--clr-bg-base);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
          font-size: 0.85rem; color: var(--clr-text-primary); line-height: 1.4;
        }
        .gr-empty-note { color: var(--clr-text-muted); font-style: italic; }

        /* ── Pinned Footer ── */
        .gr-modal-footer {
          flex-shrink: 0; display: flex; align-items: center; justify-content: flex-end;
          gap: 0.65rem; padding: 0.85rem 1.25rem; border-top: 1px solid var(--clr-border);
          background: var(--clr-bg-card); z-index: 2;
        }
        .gr-footer-btn {
          min-width: 80px; padding: 0.45rem 0.9rem; font-weight: 700;
          border-radius: 8px; display: flex; align-items: center; gap: 0.3rem;
        }
        .btn-danger-pill {
          display: flex; align-items: center; gap: 0.35rem;
          background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.3);
          color: #dc2626; padding: 0.45rem 0.95rem; border-radius: 8px;
          font-weight: 700; font-size: 0.8125rem; cursor: pointer;
        }
        .btn-danger-pill:hover { background: rgba(220,38,38,0.15); }
      `}</style>
    </div>
  );
}
