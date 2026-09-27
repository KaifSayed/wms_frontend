'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Plus,
  X,
  ChevronDown,
  Calendar,
  Trash2,
  Edit2,
  Check,
  AlertCircle,
  Phone,
  Clock,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import {
  useGetDispatches,
  useCreateDispatch,
  useUpdateDispatch,
  useDeleteDispatch,
  Dispatch,
} from '../../../hooks/useDispatches';
import { useGetClients, Client } from '../../../hooks/useClients';
import { useGetProducts, Product } from '../../../hooks/useProducts';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types & Interfaces                                                  */
/* ------------------------------------------------------------------ */

type DateFilterType = 'today' | 'week' | 'month' | 'year' | 'all' | 'custom';

interface DispatchItemForm {
  productId: string;
  productName: string;
  productCode: string;
  quantitySets: number;
  pricePerSet: number;
  totalAmount: number;
}

interface DispatchFormData {
  clientId: string;
  paymentMode: 'Cash' | 'Online';
  paymentStatus: 'Fully Paid' | 'Pending';
  amountPaid: number | '';
  notes: string;
  items: DispatchItemForm[];
}

const EMPTY_FORM: DispatchFormData = {
  clientId: '',
  paymentMode: 'Cash',
  paymentStatus: 'Fully Paid',
  amountPaid: '',
  notes: '',
  items: [],
};

/* ------------------------------------------------------------------ */
/*  Main Shops Page Component (Following Warehouse Template)          */
/* ------------------------------------------------------------------ */
export default function ShopsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Partial' | 'Overdue'>('All');

  // Date Filter State
  const [dateFilterType, setDateFilterType] = useState<DateFilterType>('today');
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  });
  const [customEndDate, setCustomEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const dateDropdownRef = useRef<HTMLDivElement>(null);

  // Add Dispatch Modal State (Inlined following Warehouse template)
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addFormData, setAddFormData] = useState<DispatchFormData>(EMPTY_FORM);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [qtyInput, setQtyInput] = useState<number | ''>(1);
  const [stockError, setStockError] = useState('');
  const [isSavingAdd, setIsSavingAdd] = useState(false);

  // View / Edit Modal State
  const [viewDispatch, setViewDispatch] = useState<Dispatch | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editForm, setEditForm] = useState<{
    status: string;
    paymentType: string;
    amountPaid: number | '';
    notes: string;
  }>({
    status: 'Pending',
    paymentType: 'Cash',
    amountPaid: '',
    notes: '',
  });

  // API Queries & Mutations
  const { data: dispatches = [], isLoading } = useGetDispatches();
  const { data: clients = [] } = useGetClients();
  const { data: products = [] } = useGetProducts();
  const { data: stockList = [] } = useGetStock();

  const createDispatchMutation = useCreateDispatch();
  const updateDispatchMutation = useUpdateDispatch(viewDispatch?._id || '');
  const deleteDispatchMutation = useDeleteDispatch();

  // Stock Map (Product ID -> Current Available Sets in Inventory)
  const stockMap = useMemo(() => {
    const m: Record<string, number> = {};
    stockList.forEach((s: any) => {
      m[s.product?._id ?? s.product] = s.currentStock ?? 0;
    });
    return m;
  }, [stockList]);

  // Total available stock sets in warehouse inventory
  const totalAvailableStock = useMemo(() => {
    return stockList.reduce((sum: number, s: any) => sum + (s.currentStock || 0), 0);
  }, [stockList]);

  // Close date dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(event.target as Node)) {
        setIsDateDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (viewDispatch) {
      setEditForm({
        status: viewDispatch.status,
        paymentType: viewDispatch.paymentType,
        amountPaid: viewDispatch.amountPaid === 0 ? '' : (viewDispatch.amountPaid ?? ''),
        notes: viewDispatch.notes || '',
      });
      setIsEditMode(false);
    }
  }, [viewDispatch]);

  // Filter Dispatches by Date Range
  const dateFilteredDispatches = useMemo(() => {
    const now = new Date();
    return dispatches.filter((d) => {
      const dDate = new Date(d.dispatchDate);

      if (dateFilterType === 'today') {
        return dDate.toDateString() === now.toDateString();
      }
      if (dateFilterType === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return dDate >= weekAgo;
      }
      if (dateFilterType === 'month') {
        return dDate.getMonth() === now.getMonth() && dDate.getFullYear() === now.getFullYear();
      }
      if (dateFilterType === 'year') {
        return dDate.getFullYear() === now.getFullYear();
      }
      if (dateFilterType === 'custom') {
        const start = new Date(customStartDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(customEndDate);
        end.setHours(23, 59, 59, 999);
        return dDate >= start && dDate <= end;
      }
      return true; // 'all'
    });
  }, [dispatches, dateFilterType, customStartDate, customEndDate]);

  // Count of dispatched sets for the top Dispatched card
  const dispatchedCount = useMemo(() => {
    return dateFilteredDispatches.reduce(
      (sum, d) => sum + (d.items?.reduce((s: number, i: any) => s + (i.quantitySets || 0), 0) ?? 0),
      0
    );
  }, [dateFilteredDispatches]);

  // Search & Status Filtered Dispatches
  const displayDispatches = useMemo(() => {
    return dateFilteredDispatches.filter((d) => {
      if (statusFilter !== 'All' && d.status !== statusFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const client = d.client as any;
        const name = typeof client === 'object' ? (client?.name || client?.shopName || '').toLowerCase() : '';
        const phone = typeof client === 'object' ? (client?.phone || '').toLowerCase() : '';
        const code = d.dispatchNumber?.toLowerCase() || '';
        return name.includes(q) || phone.includes(q) || code.includes(q);
      }
      return true;
    });
  }, [dateFilteredDispatches, statusFilter, search]);

  // Date Filter Display Label
  const dateFilterLabel = useMemo(() => {
    switch (dateFilterType) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Week (7 Days)';
      case 'month':
        return 'Month (This Month)';
      case 'year':
        return 'Year (This Year)';
      case 'custom':
        return `${customStartDate} to ${customEndDate}`;
      case 'all':
      default:
        return 'All Time';
    }
  }, [dateFilterType, customStartDate, customEndDate]);

  // Add Item Logic in Add Modal
  const currentAddProduct = products.find((p) => p._id === selectedProductId);
  const currentAddAvailableStock = currentAddProduct ? (stockMap[currentAddProduct._id] ?? 0) : 0;

  const handleAddProductToOrder = () => {
    if (!selectedProductId || !currentAddProduct) return;
    setStockError('');

    const alreadyAdded = addFormData.items
      .filter((i) => i.productId === currentAddProduct._id)
      .reduce((sum, i) => sum + i.quantitySets, 0);

    const effectiveQty = typeof qtyInput === 'number' ? qtyInput : (parseInt(qtyInput as any, 10) || 1);
    const requestedTotal = alreadyAdded + effectiveQty;

    if (requestedTotal > currentAddAvailableStock) {
      setStockError(
        `Cannot take more than ${currentAddAvailableStock} sets as it is not available in inventory. (Available: ${currentAddAvailableStock} sets, in order: ${alreadyAdded} sets)`
      );
      return;
    }

    const price = currentAddProduct.pricePerSet || currentAddProduct.wholesalePrice || 0;
    const existingIdx = addFormData.items.findIndex((i) => i.productId === currentAddProduct._id);

    if (existingIdx >= 0) {
      const updated = [...addFormData.items];
      updated[existingIdx].quantitySets += effectiveQty;
      updated[existingIdx].totalAmount = updated[existingIdx].quantitySets * price;
      setAddFormData({ ...addFormData, items: updated });
    } else {
      setAddFormData({
        ...addFormData,
        items: [
          ...addFormData.items,
          {
            productId: currentAddProduct._id,
            productName: currentAddProduct.name,
            productCode: currentAddProduct.productCode,
            quantitySets: effectiveQty,
            pricePerSet: price,
            totalAmount: effectiveQty * price,
          },
        ],
      });
    }

    setSelectedProductId('');
    setQtyInput(1);
  };

  const handleRemoveProductFromOrder = (idx: number) => {
    const updated = addFormData.items.filter((_, i) => i !== idx);
    setAddFormData({ ...addFormData, items: updated });
  };

  // Add Modal Auto Calculated Totals
  const addModalTotalPrice = useMemo(() => {
    return addFormData.items.reduce((s, i) => s + i.totalAmount, 0);
  }, [addFormData.items]);

  const addModalEffectivePaid = addFormData.paymentStatus === 'Fully Paid' ? addModalTotalPrice : (Number(addFormData.amountPaid) || 0);
  const addModalPendingAmount = Math.max(0, addModalTotalPrice - addModalEffectivePaid);

  // Handle Save New Dispatch
  const handleSaveNewDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addFormData.clientId || addFormData.items.length === 0) return;

    setIsSavingAdd(true);
    try {
      const totalAmount = addModalTotalPrice;
      const amountPaid = Number(addFormData.amountPaid) || 0;

      let paymentType: string = addFormData.paymentMode;
      if (addFormData.paymentStatus === 'Pending') {
        paymentType = amountPaid > 0 ? 'Partial' : 'Credit';
      }

      await createDispatchMutation.mutateAsync({
        client: addFormData.clientId,
        items: addFormData.items.map((i) => ({
          product: i.productId,
          quantitySets: i.quantitySets,
          pricePerSet: i.pricePerSet,
          totalAmount: i.totalAmount,
        })),
        totalAmount,
        amountPaid: addFormData.paymentStatus === 'Fully Paid' ? totalAmount : amountPaid,
        paymentType,
        notes: `Payment: ${addFormData.paymentMode} (${addFormData.paymentStatus})`,
      } as any);

      setIsAddOpen(false);
      setAddFormData(EMPTY_FORM);
      setSelectedProductId('');
      setQtyInput(1);
      setStockError('');
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to create dispatch entry');
    } finally {
      setIsSavingAdd(false);
    }
  };

  // Handle Delete Dispatch from View modal
  const handleDeleteDispatch = async () => {
    if (!viewDispatch) return;
    if (
      !confirm(
        `Are you sure you want to delete dispatch ${viewDispatch.dispatchNumber}? The items will be returned to warehouse inventory.`
      )
    )
      return;

    try {
      await deleteDispatchMutation.mutateAsync(viewDispatch._id);
      setViewDispatch(null);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to delete dispatch');
    }
  };

  // Handle Save Edit
  const handleSaveEdit = async () => {
    if (!viewDispatch) return;

    try {
      await updateDispatchMutation.mutateAsync({
        status: editForm.status as any,
        paymentType: editForm.paymentType as any,
        amountPaid: Number(editForm.amountPaid),
        notes: editForm.notes,
      });
      setViewDispatch(null);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to update dispatch');
    }
  };

  return (
    <div className="shops-page-container">
      {/* ── TOP SECTION (Matching Shops.png and Warehouse Layout) ── */}
      <div className="sh-header-row">
        <div>
          <h1 className="sh-main-title">Shops</h1>
          <p className="sh-subtitle">Shops/Dispatched Management page...</p>
        </div>

        {/* Top KPI Cards from Shops.png: Dispatched & In Inventory */}
        <div className="sh-header-actions">
          {/* Card 1: DISPATCHED */}
          <div className="available-kpi-card dispatched-kpi-card" id="kpi-shop-dispatched">
            <div className="available-kpi-header dispatched-kpi-header">Dispatched</div>
            <div className="available-kpi-number">{dispatchedCount}</div>
            <div className="available-kpi-footer">Sets ({dateFilterLabel})</div>
          </div>

          {/* Card 2: IN INVENTORY */}
          <div className="available-kpi-card" id="kpi-shop-available">
            <div className="available-kpi-header">In Inventory</div>
            <div className="available-kpi-number">{totalAvailableStock}</div>
            <div className="available-kpi-footer">Available in Stock</div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ROW: [All | Search]  [ Select date ⌵ ]  [ + Add Entry ] ── */}
      <div className="sh-controls-row">
        {/* Left: Search Bar with "All" Filter Toggle */}
        <div className="sh-search-container">
          <select
            className="sh-status-select-btn"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            title="Filter by Payment Status"
          >
            <option value="All">All</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Partial">Partial</option>
            <option value="Overdue">Overdue</option>
          </select>

          <div className="sh-search-box">
            <Search size={15} className="sh-search-icon" />
            <input
              id="sh-search-input"
              type="text"
              className="sh-search-input"
              placeholder="Search by client name, shop, phone, dispatch #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="sh-clear-search-btn"
                onClick={() => setSearch('')}
                title="Clear Search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Right Group: Select Date Dropdown & Add Entry */}
        <div className="sh-actions-container">
          {/* [ Select date ⌵ ] DROPDOWN (with D, W, M, Y, C & Calendar Picker) */}
          <div className="sh-date-dropdown-wrap" ref={dateDropdownRef}>
            <button
              type="button"
              id="btn-select-date-dropdown"
              className="sh-date-select-btn"
              onClick={() => setIsDateDropdownOpen((prev) => !prev)}
            >
              <Calendar size={15} className="text-amber-600" />
              <span className="date-btn-text">{dateFilterLabel}</span>
              <ChevronDown
                size={14}
                className={`dropdown-arrow ${isDateDropdownOpen ? 'open' : ''}`}
              />
            </button>

            {/* Dropdown Menu */}
            {isDateDropdownOpen && (
              <div className="sh-date-dropdown-menu">
                <div className="dropdown-menu-header">Filter by Period</div>

                <button
                  type="button"
                  className={`date-menu-item ${dateFilterType === 'today' ? 'active' : ''}`}
                  onClick={() => {
                    setDateFilterType('today');
                    setIsDateDropdownOpen(false);
                  }}
                >
                  <span className="item-key">D:</span> Today
                </button>

                <button
                  type="button"
                  className={`date-menu-item ${dateFilterType === 'week' ? 'active' : ''}`}
                  onClick={() => {
                    setDateFilterType('week');
                    setIsDateDropdownOpen(false);
                  }}
                >
                  <span className="item-key">W:</span> Week (Past 7 Days)
                </button>

                <button
                  type="button"
                  className={`date-menu-item ${dateFilterType === 'month' ? 'active' : ''}`}
                  onClick={() => {
                    setDateFilterType('month');
                    setIsDateDropdownOpen(false);
                  }}
                >
                  <span className="item-key">M:</span> Month (This Month)
                </button>

                <button
                  type="button"
                  className={`date-menu-item ${dateFilterType === 'year' ? 'active' : ''}`}
                  onClick={() => {
                    setDateFilterType('year');
                    setIsDateDropdownOpen(false);
                  }}
                >
                  <span className="item-key">Y:</span> Year (This Year)
                </button>

                <button
                  type="button"
                  className={`date-menu-item ${dateFilterType === 'all' ? 'active' : ''}`}
                  onClick={() => {
                    setDateFilterType('all');
                    setIsDateDropdownOpen(false);
                  }}
                >
                  <span className="item-key">All:</span> All Time
                </button>

                <div className="dropdown-menu-divider" />

                {/* Custom Range: Opens Calendar Inputs */}
                <div className="custom-calendar-section">
                  <div className="custom-calendar-title">
                    <span className="item-key">C:</span> Custom Date Range
                  </div>

                  <div className="custom-inputs-row">
                    <div className="calendar-field">
                      <label>Start Date</label>
                      <input
                        type="date"
                        className="calendar-date-input"
                        value={customStartDate}
                        onChange={(e) => setCustomStartDate(e.target.value)}
                      />
                    </div>
                    <div className="calendar-field">
                      <label>End Date</label>
                      <input
                        type="date"
                        className="calendar-date-input"
                        value={customEndDate}
                        onChange={(e) => setCustomEndDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-apply-calendar"
                    onClick={() => {
                      setDateFilterType('custom');
                      setIsDateDropdownOpen(false);
                    }}
                  >
                    Apply Custom Range
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Add Entry Button */}
          <button
            id="btn-add-entry"
            className="btn btn-primary btn-add-entry"
            onClick={() => {
              setAddFormData(EMPTY_FORM);
              setSelectedProductId('');
              setQtyInput(1);
              setStockError('');
              setIsAddOpen(true);
            }}
          >
            <Plus size={16} /> Add Entry
          </button>
        </div>
      </div>

      {/* ── SHOPS TABLE (Columns: Name | Phone no. | Pieces | Payment | Mode | Bill | Edit) ── */}
      <div className="wh-table-card">
        <div className="wh-table-responsive">
          <table className="wh-table" id="shops-table">
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Name</th>
                <th style={{ width: '18%' }}>Phone no.</th>
                <th style={{ width: '14%' }}>Pieces</th>
                <th style={{ width: '14%' }}>Payment</th>
                <th style={{ width: '12%' }}>Mode</th>
                <th style={{ width: '12%' }}>Bill</th>
                <th style={{ width: '8%', textAlign: 'center' }}>Edit</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="table-status-cell">
                    Loading dispatch records...
                  </td>
                </tr>
              ) : displayDispatches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-status-cell">
                    No dispatches found matching current filter or search criteria.
                  </td>
                </tr>
              ) : (
                displayDispatches.map((d) => {
                  const client = d.client as any;
                  const totalPieces =
                    d.items?.reduce((s: number, i: any) => s + (i.quantitySets || 0), 0) ?? 0;
                  const clientName = typeof client === 'object' ? client.name || client.shopName : 'Wholesale Client';
                  const shopName = typeof client === 'object' ? client.shopName : '';
                  const clientPhone = typeof client === 'object' ? client.phone || '—' : '—';
                  const paymentMode = d.paymentType === 'Cash' ? 'Cash' : 'Online';

                  return (
                    <tr key={d._id} className="wh-table-row">
                      {/* Name */}
                      <td className="sh-name-cell">
                        <div className="sh-client-name">{shopName || clientName}</div>
                        <div className="sh-client-sub">
                          <span className="wh-code-badge">{d.dispatchNumber}</span>
                          {shopName && shopName !== clientName && (
                            <span className="owner-text">{clientName}</span>
                          )}
                        </div>
                      </td>

                      {/* Phone no. */}
                      <td className="font-mono">{clientPhone}</td>

                      {/* Pieces / Sets */}
                      <td>
                        <span className="sh-pieces-val">{totalPieces}</span>
                      </td>

                      {/* Payment (Pending / Paid / Partial / Overdue) */}
                      <td>
                        <span
                          className={`sh-status-pill ${
                            d.status === 'Paid'
                              ? 'paid'
                              : d.status === 'Partial'
                              ? 'partial'
                              : d.status === 'Overdue'
                              ? 'overdue'
                              : 'pending'
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>

                      {/* Mode (Cash / Online) */}
                      <td>
                        <span className="sh-mode-badge">{paymentMode}</span>
                      </td>

                      {/* Bill */}
                      <td>
                        <span className="wh-price-val">
                          {d.totalAmount ? d.totalAmount.toLocaleString('en-IN') : '0'}
                        </span>
                      </td>

                      {/* Edit: View Button (Matching Shops.png) */}
                      <td style={{ textAlign: 'center' }}>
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
      </div>

      {/* ════════════════════════════════════════════════════════════════
          ADD ENTRY MODAL (Inlined following Warehouse Template)
      ════════════════════════════════════════════════════════════════ */}
      {isAddOpen && (
        <div className="wh-modal-overlay">
          <div className="wh-modal-card" id="modal-add-dispatch">
            {/* Modal Header */}
            <div className="wh-modal-header">
              <div className="wh-header-title-wrap">
                <h2 className="wh-modal-title">New Dispatch Entry</h2>
              </div>
              <button
                type="button"
                className="wh-modal-close-btn"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body with internal custom slim scrollbar */}
            <form id="form-add-dispatch" onSubmit={handleSaveNewDispatch} className="wh-modal-body">
              {/* 1. Select Client */}
              <div className="wh-form-field">
                <label className="wh-form-label" htmlFor="sh-select-client">
                  Select Client
                </label>
                <select
                  id="sh-select-client"
                  className="wh-modal-input"
                  value={addFormData.clientId}
                  onChange={(e) => setAddFormData({ ...addFormData, clientId: e.target.value })}
                  required
                >
                  <option value="">-- Choose Wholesale Client / Shop --</option>
                  {clients.map((c: Client) => (
                    <option key={c._id} value={c._id}>
                      {c.shopName || c.name} ({c.name}) — {c.city || 'India'}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Select Products/Designs */}
              <div className="wh-form-field">
                <label className="wh-form-label" htmlFor="sh-select-product">
                  Select Products/Designs
                </label>
                <div className="product-picker-row">
                  <select
                    id="sh-select-product"
                    className="wh-modal-input flex-1"
                    value={selectedProductId}
                    onChange={(e) => {
                      setSelectedProductId(e.target.value);
                      setStockError('');
                    }}
                  >
                    <option value="">-- Select Product Design --</option>
                    {products.map((p: Product) => {
                      const avail = stockMap[p._id] ?? 0;
                      return (
                        <option key={p._id} value={p._id} disabled={avail <= 0}>
                          {p.name} [{p.productCode}] — Avail: {avail} sets (₹{p.pricePerSet || p.wholesalePrice}/set)
                        </option>
                      );
                    })}
                  </select>

                  <div className="qty-wrap">
                    <input
                      type="number"
                      min={1}
                      max={currentAddAvailableStock || 9999}
                      className="wh-modal-input qty-input"
                      placeholder="1"
                      value={qtyInput}
                      onChange={(e) =>
                        setQtyInput(e.target.value === '' ? '' : Math.max(1, parseInt(e.target.value, 10) || 1))
                      }
                      title="Quantity of sets"
                    />
                    <span className="qty-suffix">sets</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-add-prod"
                    onClick={handleAddProductToOrder}
                    disabled={!selectedProductId || currentAddAvailableStock <= 0}
                  >
                    <Plus size={15} /> Add
                  </button>
                </div>

                {stockError && (
                  <div className="stock-error-msg" role="alert">
                    ⚠ {stockError}
                  </div>
                )}
              </div>

              {/* 3. Selected Products List */}
              {addFormData.items.length > 0 && (
                <div className="selected-items-card">
                  <div className="selected-items-header">Selected Products:</div>
                  <div className="selected-items-list">
                    {addFormData.items.map((item, idx) => (
                      <div key={idx} className="selected-item-row">
                        <div className="item-info">
                          <span className="item-name">{item.productName}</span>
                          <span className="item-calc">
                            {item.quantitySets} sets × ₹{item.pricePerSet} = ₹{item.totalAmount?.toLocaleString('en-IN')}
                          </span>
                        </div>

                        <div className="item-actions">
                          <span className="item-pes-pill">
                            {item.quantitySets} sets
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveProductFromOrder(idx)}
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
                    <span className="total-val">Rs: {addModalTotalPrice.toLocaleString('en-IN')} (Auto cal)</span>
                  </div>
                </div>
              )}

              {/* 4. Payment Method: Paying with Cash or Paying Online */}
              <div className="wh-form-field">
                <label className="wh-form-label">Payment Method</label>
                <div className="toggle-btn-row">
                  <button
                    type="button"
                    className={`mode-toggle-btn ${addFormData.paymentMode === 'Cash' ? 'active' : ''}`}
                    onClick={() => setAddFormData({ ...addFormData, paymentMode: 'Cash' })}
                  >
                    Paying with Cash
                  </button>
                  <button
                    type="button"
                    className={`mode-toggle-btn ${addFormData.paymentMode === 'Online' ? 'active' : ''}`}
                    onClick={() => setAddFormData({ ...addFormData, paymentMode: 'Online' })}
                  >
                    Paying Online
                  </button>
                </div>
              </div>

              {/* 5. Payment Status: Fully Paid or Pending (Amount Paid) */}
              <div className="wh-form-field">
                <label className="wh-form-label">Payment Status</label>
                <div className="toggle-btn-row">
                  <button
                    type="button"
                    className={`mode-toggle-btn ${addFormData.paymentStatus === 'Fully Paid' ? 'active' : ''}`}
                    onClick={() => setAddFormData({ ...addFormData, paymentStatus: 'Fully Paid' })}
                  >
                    Fully Paid
                  </button>
                  <button
                    type="button"
                    className={`mode-toggle-btn ${addFormData.paymentStatus === 'Pending' ? 'active' : ''}`}
                    onClick={() => setAddFormData({ ...addFormData, paymentStatus: 'Pending' })}
                  >
                    Pending (Amount Paid)
                  </button>
                </div>
              </div>

              {/* If Pending: Input for Amount Paid and Pending Amount (Auto Cal) */}
              {addFormData.paymentStatus === 'Pending' && (
                <div className="pending-section">
                  <div className="wh-form-field">
                    <label className="wh-form-label" htmlFor="sh-input-amount-paid">
                      Amount Paid (Rs):
                    </label>
                    <input
                      id="sh-input-amount-paid"
                      type="number"
                      min={0}
                      max={addModalTotalPrice}
                      className="wh-modal-input"
                      value={addFormData.amountPaid === 0 ? '' : addFormData.amountPaid}
                      onChange={(e) =>
                        setAddFormData({
                          ...addFormData,
                          amountPaid: e.target.value === '' ? '' : Number(e.target.value),
                        })
                      }
                      placeholder="0"
                    />
                  </div>

                  <div className="pending-calc-badge">
                    <span>Pending Amount:</span>
                    <strong>Rs: {addModalPendingAmount.toLocaleString('en-IN')} (Auto Cal)</strong>
                  </div>
                </div>
              )}
            </form>

            {/* Pinned Modal Footer */}
            <div className="wh-modal-footer">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setIsAddOpen(false)}
              >
                Close
              </button>
              <button
                type="submit"
                form="form-add-dispatch"
                className="btn btn-primary"
                disabled={isSavingAdd || addFormData.items.length === 0 || !addFormData.clientId}
              >
                {isSavingAdd ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
          VIEW / EDIT DISPATCH MODAL (In View: [ Delete ] [ Edit ] [ Close ])
      ════════════════════════════════════════════════════════════════ */}
      {viewDispatch && (
        <div className="wh-modal-overlay">
          <div className="wh-modal-card view-modal-card" id="modal-view-dispatch">
            <div className="wh-modal-header">
              <div className="wh-header-title-wrap">
                <h2 className="wh-modal-title">
                  {isEditMode ? 'Edit Dispatch Entry' : 'Dispatch Details'}
                </h2>
                <span className="wh-code-badge text-xs">{viewDispatch.dispatchNumber}</span>
              </div>
              <button
                type="button"
                className="wh-modal-close-btn"
                onClick={() => setViewDispatch(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body with internal custom slim scrollbar */}
            <div className="wh-modal-body">
              {!isEditMode ? (
                /* ── VIEW MODE ── */
                <>
                  <div className="view-grid">
                    <div className="view-detail-card">
                      <span className="view-label">Client Shop:</span>
                      <span className="view-val-bold">
                        {(viewDispatch.client as any)?.shopName || (viewDispatch.client as any)?.name || 'Client'}
                      </span>
                      <span className="view-sub">
                        Owner: {(viewDispatch.client as any)?.name || '—'} • Phone: {(viewDispatch.client as any)?.phone || '—'}
                      </span>
                    </div>

                    <div className="view-detail-card">
                      <span className="view-label">Date Dispatched:</span>
                      <span className="view-val">{formatDate(viewDispatch.dispatchDate)}</span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="view-items-section">
                    <div className="view-items-title">Dispatched Products:</div>
                    <div className="view-items-table">
                      {viewDispatch.items?.map((it: any, idx: number) => {
                        const pName = typeof it.product === 'object' ? it.product?.name : 'Product';
                        const pCode = typeof it.product === 'object' ? it.product?.productCode : '';
                        return (
                          <div key={idx} className="view-item-row">
                            <div>
                              <div className="font-semibold text-slate-800">{pName}</div>
                              <div className="text-xs text-slate-500">{pCode}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-slate-900">{it.quantitySets} sets</div>
                              <div className="text-xs text-slate-500">
                                @ ₹{it.pricePerSet} = ₹{it.totalAmount?.toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Financial Breakdown */}
                  <div className="view-financial-summary">
                    <div className="financial-row">
                      <span>Total Bill Amount:</span>
                      <strong className="text-base text-slate-900">
                        Rs: {viewDispatch.totalAmount?.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div className="financial-row">
                      <span>Amount Paid:</span>
                      <span className="text-emerald-600 font-bold">
                        Rs: {viewDispatch.amountPaid?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="financial-row">
                      <span>Pending Balance:</span>
                      <span className="text-amber-600 font-bold">
                        Rs: {viewDispatch.amountOutstanding?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="financial-row">
                      <span>Payment Status / Mode:</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`sh-status-pill ${
                            viewDispatch.status === 'Paid' ? 'paid' : 'pending'
                          }`}
                        >
                          {viewDispatch.status}
                        </span>
                        <span className="sh-mode-badge">{viewDispatch.paymentType}</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* ── EDIT MODE ── */
                <div className="edit-form-container">
                  <div className="wh-form-field">
                    <label className="wh-form-label">Payment Status</label>
                    <select
                      className="wh-modal-input"
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>

                  <div className="wh-form-field">
                    <label className="wh-form-label">Payment Method</label>
                    <select
                      className="wh-modal-input"
                      value={editForm.paymentType}
                      onChange={(e) => setEditForm({ ...editForm, paymentType: e.target.value })}
                    >
                      <option value="Cash">Cash</option>
                      <option value="Online">Online</option>
                      <option value="Credit">Credit</option>
                      <option value="Partial">Partial</option>
                    </select>
                  </div>

                  <div className="wh-form-field">
                    <label className="wh-form-label">Amount Paid (Rs)</label>
                    <input
                      type="number"
                      min={0}
                      max={viewDispatch.totalAmount}
                      className="wh-modal-input"
                      value={editForm.amountPaid === 0 ? '' : editForm.amountPaid}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          amountPaid: e.target.value === '' ? '' : Number(e.target.value),
                        })
                      }
                      placeholder="0"
                    />
                  </div>

                  <div className="wh-form-field">
                    <label className="wh-form-label">Notes</label>
                    <textarea
                      rows={2}
                      className="wh-modal-textarea"
                      value={editForm.notes}
                      onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer: Matching Shops.png "In View: [Delete] [Edit] [Close]" */}
            <div className="wh-modal-footer">
              {!isEditMode ? (
                <>
                  <button
                    type="button"
                    className="btn btn-danger-pill"
                    onClick={handleDeleteDispatch}
                    title="Delete this dispatch and restore inventory"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setIsEditMode(true)}
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setViewDispatch(null)}
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setIsEditMode(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveEdit}
                  >
                    Save Changes
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES (MATCHING WAREHOUSE TEMPLATE) ── */}
      <style jsx>{`
        .shops-page-container {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        /* ── Header Row ── */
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

        /* Top KPI Cards (Matching Warehouse layout) */
        .available-kpi-card {
          border: 2px solid var(--clr-border);
          border-radius: 12px;
          background: var(--clr-bg-card);
          padding: 0.5rem 1.15rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 125px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
        }

        .available-kpi-header {
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-text-secondary);
        }

        .available-kpi-number {
          font-size: 1.75rem;
          font-weight: 900;
          font-family: monospace;
          color: var(--clr-text-primary);
          line-height: 1.15;
          margin: 0.15rem 0;
        }

        .available-kpi-footer {
          font-size: 0.65rem;
          color: var(--clr-text-muted);
          font-weight: 600;
        }

        .dispatched-kpi-card {
          border-top: 3.5px solid var(--clr-accent);
        }

        .dispatched-kpi-header {
          color: var(--clr-accent);
        }

        /* ── Controls Row ── */
        .sh-controls-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .sh-search-container {
          display: flex;
          align-items: center;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          overflow: hidden;
          flex: 1;
          max-width: 480px;
          height: 42px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.02);
        }

        .sh-status-select-btn {
          height: 100%;
          padding: 0 0.85rem;
          background: var(--clr-bg-elevated);
          border: none;
          border-right: 1.5px solid var(--clr-border);
          font-size: 0.8125rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
          outline: none;
          cursor: pointer;
        }

        .sh-search-box {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
          height: 100%;
        }

        .sh-search-icon {
          position: absolute;
          left: 0.75rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .sh-search-input {
          width: 100%;
          height: 100%;
          padding: 0 2rem 0 2.25rem;
          border: none;
          background: transparent;
          font-size: 0.8125rem;
          color: var(--clr-text-primary);
          outline: none;
        }

        .sh-clear-search-btn {
          position: absolute;
          right: 0.65rem;
          background: none;
          border: none;
          color: var(--clr-text-muted);
          font-size: 0.75rem;
          cursor: pointer;
        }

        .sh-actions-container {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        /* ── Date Dropdown Button & Menu ── */
        .sh-date-dropdown-wrap {
          position: relative;
        }

        .sh-date-select-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          height: 42px;
          padding: 0 1rem;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          color: var(--clr-text-primary);
          font-size: 0.8125rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
          transition: all 120ms ease;
        }

        .sh-date-select-btn:hover {
          border-color: var(--clr-accent);
          color: var(--clr-accent);
        }

        .date-btn-text {
          font-weight: 700;
        }

        .dropdown-arrow {
          color: var(--clr-text-muted);
          transition: transform 150ms ease;
        }

        .dropdown-arrow.open {
          transform: rotate(180deg);
        }

        .sh-date-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          z-index: 60;
          min-width: 280px;
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 14px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
          padding: 0.6rem;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .dropdown-menu-header {
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--clr-text-muted);
          padding: 0.25rem 0.65rem;
          letter-spacing: 0.05em;
        }

        .date-menu-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: none;
          border: none;
          border-radius: 7px;
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--clr-text-primary);
          cursor: pointer;
          text-align: left;
          transition: background 120ms ease;
        }

        .date-menu-item:hover {
          background: var(--clr-bg-elevated);
        }

        .date-menu-item.active {
          background: rgba(79, 70, 229, 0.1);
          color: var(--clr-accent);
          font-weight: 700;
        }

        .item-key {
          font-family: monospace;
          font-weight: 800;
          color: var(--clr-accent);
        }

        .dropdown-menu-divider {
          height: 1px;
          background: var(--clr-border);
          margin: 0.35rem 0;
        }

        .custom-calendar-section {
          padding: 0.4rem;
          background: var(--clr-bg-elevated);
          border-radius: 9px;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .custom-calendar-title {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .custom-inputs-row {
          display: flex;
          gap: 0.5rem;
        }

        .calendar-field {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .calendar-field label {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--clr-text-muted);
        }

        .calendar-date-input {
          width: 100%;
          height: 32px;
          padding: 0 0.4rem;
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 6px;
          font-size: 0.75rem;
          color: var(--clr-text-primary);
          outline: none;
        }

        .btn-apply-calendar {
          height: 32px;
          background: var(--clr-accent);
          color: #ffffff;
          border: none;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 120ms ease;
        }

        .btn-apply-calendar:hover {
          background: var(--clr-accent-hover);
        }

        .btn-add-entry {
          height: 42px;
          padding: 0 1.1rem;
          border-radius: 10px;
        }

        /* ── Shops Table (Following wh-table from Warehouse) ── */
        .wh-table-card {
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.04);
        }

        .wh-table-responsive {
          width: 100%;
          overflow-x: auto;
        }

        .wh-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
          text-align: left;
        }

        .wh-table thead th {
          background: var(--clr-bg-elevated);
          padding: 0.875rem 1rem;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-text-secondary);
          border-bottom: 1.5px solid var(--clr-border);
          white-space: nowrap;
        }

        .wh-table-row {
          border-bottom: 1px solid var(--clr-border);
          transition: background 100ms ease;
        }

        .wh-table-row:hover {
          background: var(--clr-bg-elevated);
        }

        .wh-table td {
          padding: 0.875rem 1rem;
          vertical-align: middle;
        }

        .wh-code-badge {
          display: inline-block;
          font-family: monospace;
          font-weight: 800;
          font-size: 0.8125rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 7px;
          border-radius: 6px;
          color: var(--clr-text-primary);
        }

        .wh-price-val {
          font-weight: 800;
          font-family: monospace;
          color: var(--clr-text-primary);
        }

        .table-status-cell {
          text-align: center;
          padding: 2.5rem 1rem !important;
          color: var(--clr-text-muted);
        }

        .sh-client-name {
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .sh-client-sub {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 2px;
        }

        .owner-text {
          font-size: 0.72rem;
          color: var(--clr-text-muted);
        }

        .sh-pieces-val {
          font-weight: 800;
          font-family: monospace;
          font-size: 0.95rem;
        }

        .sh-status-pill {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 6px;
        }

        .sh-status-pill.paid {
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        }

        .sh-status-pill.pending {
          background: rgba(245, 158, 11, 0.12);
          color: #d97706;
        }

        .sh-status-pill.partial {
          background: rgba(99, 102, 241, 0.12);
          color: #6366f1;
        }

        .sh-status-pill.overdue {
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        }

        .sh-mode-badge {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 600;
          background: var(--clr-bg-elevated);
          padding: 2px 7px;
          border-radius: 5px;
          color: var(--clr-text-secondary);
        }

        .btn-view-pill {
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-primary);
          font-weight: 700;
          font-size: 0.8125rem;
          padding: 4px 14px;
          border-radius: 20px;
          cursor: pointer;
          transition: all 120ms ease;
        }

        .btn-view-pill:hover {
          background: var(--clr-accent);
          color: #ffffff;
          border-color: var(--clr-accent);
        }

        /* ════════════════════════════════════════════════════════════════
           MODAL DIALOG (EXACT WAREHOUSE TEMPLATE WITH INTERNAL SLIM SCROLLBAR)
        ════════════════════════════════════════════════════════════════ */
        .wh-modal-overlay {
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

        .wh-modal-card {
          width: 100%;
          max-width: 520px;
          max-height: 88vh;
          display: flex;
          flex-direction: column;
          overflow: hidden; /* Clips all inner content to rounded corners */
          background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border);
          border-radius: 18px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
        }

        .view-modal-card {
          max-width: 560px;
        }

        /* Pinned Modal Header */
        .wh-modal-header {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--clr-border);
          background: var(--clr-bg-card);
          z-index: 2;
        }

        .wh-header-title-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .wh-modal-title {
          font-size: 1.15rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin: 0;
        }

        .wh-modal-close-btn {
          background: none;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          transition: color 120ms ease;
        }
        .wh-modal-close-btn:hover {
          color: var(--clr-text-primary);
          background: var(--clr-bg-elevated);
        }

        /* Scrollable Modal Body with Slim Custom Internal Scrollbar */
        .wh-modal-body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 1.25rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        /* Slim elegant internal scrollbar matching Warehouse template */
        .wh-modal-body::-webkit-scrollbar {
          width: 6px;
        }
        .wh-modal-body::-webkit-scrollbar-track {
          background: transparent;
          margin: 6px 0;
        }
        .wh-modal-body::-webkit-scrollbar-thumb {
          background: var(--clr-border);
          border-radius: 99px;
        }
        .wh-modal-body::-webkit-scrollbar-thumb:hover {
          background: var(--clr-text-muted);
        }
        .wh-modal-body {
          scrollbar-width: thin;
          scrollbar-color: var(--clr-border) transparent;
        }

        .wh-form-field {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
        }

        .wh-form-label {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-text-secondary);
        }

        .wh-modal-input {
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
          transition: border-color 120ms ease;
        }
        .wh-modal-input:focus:not(:disabled) {
          border-color: var(--clr-accent);
        }

        .wh-modal-textarea {
          width: 100%;
          background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border);
          border-radius: 8px;
          padding: 0.5rem 0.875rem;
          font-size: 0.875rem;
          color: var(--clr-text-primary);
          outline: none;
          font-family: inherit;
          resize: none;
          transition: border-color 120ms ease;
        }
        .wh-modal-textarea:focus:not(:disabled) {
          border-color: var(--clr-accent);
        }

        .product-picker-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .qty-wrap {
          position: relative;
          width: 90px;
          flex-shrink: 0;
        }

        .qty-input {
          padding-right: 2.2rem;
          text-align: center;
          font-weight: 700;
        }

        .qty-suffix {
          position: absolute;
          right: 0.5rem;
          top: 50%;
          transform: translateY(-50%);
          font-size: 0.7rem;
          color: var(--clr-text-muted);
          pointer-events: none;
        }

        .btn-add-prod {
          height: 42px;
          padding: 0 0.85rem;
          font-size: 0.8rem;
          flex-shrink: 0;
        }

        .stock-error-msg {
          font-size: 0.75rem;
          color: #dc2626;
          background: rgba(220, 38, 38, 0.08);
          border: 1px solid rgba(220, 38, 38, 0.2);
          border-radius: 6px;
          padding: 0.4rem 0.65rem;
        }

        .selected-items-card {
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          overflow: hidden;
          background: var(--clr-bg-surface);
        }

        .selected-items-header {
          padding: 0.5rem 0.85rem;
          background: var(--clr-bg-elevated);
          font-size: 0.72rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: var(--clr-text-secondary);
          border-bottom: 1px solid var(--clr-border);
        }

        .selected-items-list {
          display: flex;
          flex-direction: column;
          max-height: 180px;
          overflow-y: auto;
        }

        .selected-item-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.55rem 0.85rem;
          border-bottom: 1px solid var(--clr-border);
          font-size: 0.8rem;
        }

        .selected-item-row:last-child {
          border-bottom: none;
        }

        .item-info {
          display: flex;
          flex-direction: column;
          gap: 0.1rem;
        }

        .item-name {
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .item-calc {
          font-size: 0.72rem;
          color: var(--clr-text-muted);
        }

        .item-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .item-pes-pill {
          font-size: 0.72rem;
          font-weight: 800;
          background: var(--clr-bg-elevated);
          padding: 2px 7px;
          border-radius: 4px;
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
          background: rgba(79, 70, 229, 0.1);
          color: var(--clr-accent);
        }

        .pending-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(245, 158, 11, 0.06);
          border: 1px dashed rgba(245, 158, 11, 0.3);
          border-radius: 8px;
        }

        .pending-calc-badge {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: #d97706;
        }

        .wh-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-top: 1px solid var(--clr-border);
          flex-shrink: 0;
          background: var(--clr-bg-card);
        }

        .btn-danger-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: 1.5px solid rgba(239, 68, 68, 0.3);
          padding: 0.45rem 1rem;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 120ms ease;
        }

        .btn-danger-pill:hover {
          background: #ef4444;
          color: #ffffff;
        }

        /* ── View Modal Details Layout ── */
        .view-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.85rem;
        }

        .view-detail-card {
          background: var(--clr-bg-elevated);
          padding: 0.75rem;
          border-radius: 9px;
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .view-label {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--clr-text-muted);
        }

        .view-val-bold {
          font-size: 0.95rem;
          font-weight: 800;
          color: var(--clr-text-primary);
        }

        .view-val {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        .view-sub {
          font-size: 0.7rem;
          color: var(--clr-text-secondary);
        }

        .view-items-section {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .view-items-title {
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          color: var(--clr-text-muted);
        }

        .view-items-table {
          border: 1.5px solid var(--clr-border);
          border-radius: 10px;
          overflow: hidden;
          background: var(--clr-bg-card);
        }

        .view-item-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.65rem 0.85rem;
          border-bottom: 1px solid var(--clr-border);
          font-size: 0.825rem;
        }

        .view-item-row:last-child {
          border-bottom: none;
        }

        .view-financial-summary {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: var(--clr-bg-elevated);
          padding: 0.85rem;
          border-radius: 10px;
          border: 1px solid var(--clr-border);
        }

        .financial-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.825rem;
        }

        .edit-form-container {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
      `}</style>
    </div>
  );
}
