'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search, Plus, X, Eye, ChevronDown, Trash2, Edit2,
  Receipt, Upload, Camera, Tag, Calendar,
} from 'lucide-react';
import {
  useGetExpenses,
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
  useApproveExpense,
  useRejectExpense,
  Expense,
} from '../../../hooks/useExpenses';
import { useAuthStore } from '../../../store/useAuthStore';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Constants & Config                                                */
/* ------------------------------------------------------------------ */
const QUICK_TAGS = ['Fabric', 'Food', 'Travel', 'Parcel', 'Utilities', 'Repairs'] as const;
type QuickTag = (typeof QUICK_TAGS)[number];

const CATEGORY_MAP: Record<QuickTag, string> = {
  Fabric:    'Misc Work',
  Food:      'Tea & Refreshments',
  Travel:    'Transport',
  Parcel:    'Transport',
  Utilities: 'Utilities',
  Repairs:   'Repairs',
};

const STATUS_CONFIG: Record<Expense['status'], { cls: string; label: string }> = {
  Pending:  { cls: 'exp-status--pending',  label: 'Pending'  },
  Approved: { cls: 'exp-status--approved', label: 'Approved' },
  Rejected: { cls: 'exp-status--rejected', label: 'Rejected' },
  Paid:     { cls: 'exp-status--paid',     label: 'Paid'     },
};

const TAG_CATEGORY_LABELS: Record<string, string> = {
  Transport:          'Travel / Parcel',
  'Tea & Refreshments': 'Food',
  'Misc Work':        'Fabric / Misc',
  Utilities:          'Utilities',
  Repairs:            'Repairs',
  Other:              'Other',
};

interface ExpenseFormData {
  personName: string;
  description: string;
  selectedTag: QuickTag | '';
  amount: number | '';
  receiptFileName: string;
}

const EMPTY_FORM: ExpenseFormData = {
  personName: '',
  description: '',
  selectedTag: '',
  amount: '',
  receiptFileName: '',
};

const DATE_OPTS = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
] as const;
type DateOpt = (typeof DATE_OPTS)[number]['key'];

/* ------------------------------------------------------------------ */
/*  Main Expenses Page                                                */
/* ------------------------------------------------------------------ */
export default function ExpensesPage() {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<DateOpt>('all');
  const [isDateOpen, setIsDateOpen] = useState(false);
  const dateRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal State (Following Warehouse Template: 3-mode unified modal)
  const [modalMode, setModalMode] = useState<'add' | 'view' | 'edit'>('add');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeExpense, setActiveExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState<ExpenseFormData>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const { data: expenses = [], isLoading } = useGetExpenses();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setIsDateOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* Filter & search */
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter((exp) => {
      const d = new Date(exp.expenseDate);
      if (dateFilter === 'today') {
        if (d.toDateString() !== now.toDateString()) return false;
      } else if (dateFilter === 'week') {
        const ago = new Date(now.getTime() - 7 * 86400000);
        if (d < ago) return false;
      } else if (dateFilter === 'month') {
        if (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear()) return false;
      }
      if (search) {
        const q = search.toLowerCase();
        return (
          exp.description.toLowerCase().includes(q) ||
          exp.category.toLowerCase().includes(q) ||
          exp.expenseCode.toLowerCase().includes(q) ||
          (exp.requestedByName || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [expenses, search, dateFilter]);

  /* KPI Aggregates */
  const todayTotal = useMemo(() => {
    const now = new Date();
    return expenses
      .filter((e) => new Date(e.expenseDate).toDateString() === now.toDateString())
      .reduce((s, e) => s + e.amount, 0);
  }, [expenses]);

  const allTimeTotal = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const deleteMutation = useDeleteExpense();

  // Open Add Modal
  const handleOpenAdd = () => {
    setActiveExpense(null);
    setFormData(EMPTY_FORM);
    setModalMode('add');
    setIsModalOpen(true);
  };

  // Open View Modal
  const handleOpenView = (exp: Expense) => {
    setActiveExpense(exp);
    const tagEntry = Object.entries(CATEGORY_MAP).find(
      ([, cat]) => cat === exp.category
    );
    setFormData({
      personName: exp.requestedByName || (exp.requestedBy as any)?.name || '',
      description: exp.description || '',
      selectedTag: (tagEntry ? tagEntry[0] : '') as QuickTag | '',
      amount: exp.amount ?? '',
      receiptFileName: exp.receiptImage || '',
    });
    setModalMode('view');
    setIsModalOpen(true);
  };

  // Switch from View mode into Edit mode without closing modal
  const handleSwitchToEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setModalMode('edit');
  };

  // Cancel Edit mode and revert back to View mode
  const handleCancelEdit = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (activeExpense) {
      const tagEntry = Object.entries(CATEGORY_MAP).find(
        ([, cat]) => cat === activeExpense.category
      );
      setFormData({
        personName: activeExpense.requestedByName || (activeExpense.requestedBy as any)?.name || '',
        description: activeExpense.description || '',
        selectedTag: (tagEntry ? tagEntry[0] : '') as QuickTag | '',
        amount: activeExpense.amount ?? '',
        receiptFileName: activeExpense.receiptImage || '',
      });
    }
    setModalMode('view');
  };

  // Close Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveExpense(null);
    setFormData(EMPTY_FORM);
  };

  // Save Expense (Create or Update)
  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description?.trim() || !formData.amount) return;

    setIsSaving(true);
    try {
      const category = formData.selectedTag
        ? (CATEGORY_MAP[formData.selectedTag] as Expense['category'])
        : 'Other';

      const payload = {
        category,
        description: formData.description.trim(),
        amount: Number(formData.amount) || 0,
        requestedByName: formData.personName?.trim() || undefined,
        notes: formData.personName ? `Person: ${formData.personName.trim()}` : undefined,
      };

      if (modalMode === 'edit' && activeExpense) {
        await updateMutation.mutateAsync({ id: activeExpense._id, expenseData: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }

      handleCloseModal();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to save expense');
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Expense
  const handleDeleteExpense = async () => {
    if (!activeExpense) return;
    if (!confirm(`Delete expense "${activeExpense.expenseCode || activeExpense.description}"? This cannot be undone.`)) return;

    try {
      await deleteMutation.mutateAsync(activeExpense._id);
      handleCloseModal();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'Failed to delete expense');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFormData((f) => ({ ...f, receiptFileName: file.name }));
  };

  const toggleTag = (tag: QuickTag) => {
    if (modalMode === 'view') return;
    setFormData((f) => ({ ...f, selectedTag: f.selectedTag === tag ? '' : tag }));
  };

  const isReadOnly = modalMode === 'view';
  const dateBtnLabel = DATE_OPTS.find((d) => d.key === dateFilter)?.label || 'Filter';

  return (
    <div className="exp-page-container">

      {/* ── HEADER ── */}
      <div className="exp-header-row">
        <div>
          <h1 className="exp-main-title">Expenses</h1>
          <p className="exp-subtitle">
            Operational costs, petty cash ("Kharchi") and daily expense tracking.
          </p>
        </div>

        <div className="exp-header-kpis">
          <div className="exp-kpi-card" id="kpi-exp-today">
            <div className="exp-kpi-label">Today's Kharchi</div>
            <div className="exp-kpi-number">{isLoading ? '—' : formatCurrencyINR(todayTotal)}</div>
            <div className="exp-kpi-sub">Spent Today</div>
          </div>
          <div className="exp-kpi-card exp-kpi-card--total" id="kpi-exp-total">
            <div className="exp-kpi-label exp-kpi-label--total">Total Expenses</div>
            <div className="exp-kpi-number">{isLoading ? '—' : formatCurrencyINR(allTimeTotal)}</div>
            <div className="exp-kpi-sub">All Time</div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ── */}
      <div className="exp-controls-row">
        {/* Search */}
        <div className="exp-search-box">
          <Search size={14} className="exp-search-icon" />
          <input
            id="exp-search-input"
            type="text"
            className="exp-search-input"
            placeholder="Search by description, category, code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="exp-search-clear" onClick={() => setSearch('')} type="button">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="exp-controls-right">
          {/* Date Filter */}
          <div className="exp-date-box" ref={dateRef}>
            <button
              type="button"
              className="exp-date-btn"
              onClick={() => setIsDateOpen((o) => !o)}
              id="exp-btn-date-filter"
            >
              <Calendar size={13} />
              <span>{dateBtnLabel}</span>
              <ChevronDown size={13} className={`exp-date-arrow ${isDateOpen ? 'open' : ''}`} />
            </button>
            {isDateOpen && (
              <div className="exp-date-dropdown">
                {DATE_OPTS.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    className={`exp-date-item ${dateFilter === d.key ? 'active' : ''}`}
                    onClick={() => {
                      setDateFilter(d.key);
                      setIsDateOpen(false);
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Add Expense Button */}
          <button
            id="btn-add-expense"
            className="btn btn-primary exp-btn-add"
            onClick={handleOpenAdd}
          >
            <Plus size={15} /> Add Expense
          </button>
        </div>
      </div>

      {/* ── EXPENSES TABLE ── */}
      <div className="exp-table-card">
        <div className="exp-table-scroll">
          <table className="exp-table" id="expenses-table">
            <thead>
              <tr>
                <th style={{ width: '12%' }}>Amount</th>
                <th style={{ width: '30%' }}>Reason / Kharchi</th>
                <th style={{ width: '15%' }}>Category / Tag</th>
                <th style={{ width: '12%' }}>Receipt</th>
                <th style={{ width: '12%' }}>Status</th>
                <th style={{ width: '11%' }}>Date</th>
                <th style={{ width: '8%', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="exp-status-cell">Loading expenses...</td>
                </tr>
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="exp-status-cell">
                    <div className="exp-empty-state">
                      <Receipt size={32} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                      <p>No expenses found for this filter.</p>
                      <p className="exp-empty-sub">Click <strong>Add Expense</strong> to log a kharchi.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp._id} className="exp-table-row">
                    <td>
                      <span className="exp-amount-cell">
                        ₹{exp.amount.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td>
                      <div className="exp-desc-text">{exp.description}</div>
                      {(exp.requestedByName || (exp.requestedBy as any)?.name) && (
                        <div className="exp-person-sub">
                          {exp.requestedByName || (exp.requestedBy as any)?.name}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="exp-cat-tag">
                        <Tag size={10} /> {TAG_CATEGORY_LABELS[exp.category] || exp.category}
                      </span>
                    </td>
                    <td>
                      {exp.receiptImage ? (
                        <span className="exp-receipt-yes">
                          <Receipt size={12} /> Yes
                        </span>
                      ) : (
                        <span className="exp-na-cell">N/A</span>
                      )}
                    </td>
                    <td>
                      <span className={`exp-status-pill ${STATUS_CONFIG[exp.status].cls}`}>
                        {STATUS_CONFIG[exp.status].label}
                      </span>
                    </td>
                    <td className="exp-date-col">{formatDate(exp.expenseDate)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn-view-pill"
                        id={`btn-view-exp-${exp._id}`}
                        onClick={() => handleOpenView(exp)}
                        title="View expense details"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── EXPENSE MODAL (ADD, VIEW, EDIT MODES - EXACT WAREHOUSE PATTERN) ── */}
      {isModalOpen && (
        <div className="exp-modal-overlay">
          <div className="exp-modal-card" id="modal-expense-form">
            {/* ── Pinned Header ── */}
            <div className="exp-modal-header">
              <div className="exp-modal-header-left">
                <Receipt size={16} className="exp-modal-icon" />
                <h2 className="exp-modal-title">
                  {modalMode === 'add'
                    ? 'Add Expense Form'
                    : modalMode === 'edit'
                    ? `Edit Expense (${activeExpense?.expenseCode || ''})`
                    : `Expense Details (${activeExpense?.expenseCode || ''})`}
                </h2>
                {modalMode === 'view' && <span className="exp-mode-badge exp-view-badge">Read Only</span>}
                {modalMode === 'edit' && <span className="exp-mode-badge exp-edit-badge">Editing</span>}
              </div>
              <button
                type="button"
                className="exp-modal-close-btn"
                onClick={handleCloseModal}
                id="btn-close-modal"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* ── Scrollable Body as Form ── */}
            <form id="exp-expense-form" onSubmit={handleSaveExpense} className="exp-modal-body">
              {/* View/Edit metadata */}
              {activeExpense && modalMode !== 'add' && (
                <div className="exp-view-meta">
                  <span className="exp-code">{activeExpense.expenseCode}</span>
                  <span className={`exp-status-badge ${STATUS_CONFIG[activeExpense.status].cls}`}>
                    {STATUS_CONFIG[activeExpense.status].label}
                  </span>
                  <span className="exp-meta-date">{formatDate(activeExpense.expenseDate)}</span>
                </div>
              )}

              {/* 1. Person / Shop Name */}
              <div className="exp-form-field">
                <label className="exp-form-label" htmlFor="exp-input-person">Person or Shop's Name</label>
                {isReadOnly ? (
                  <div className="exp-read-field">{formData.personName || '—'}</div>
                ) : (
                  <input
                    id="exp-input-person"
                    type="text"
                    className="exp-modal-input"
                    placeholder="e.g. Ramesh / Patel Silk House"
                    value={formData.personName}
                    onChange={(e) => setFormData((f) => ({ ...f, personName: e.target.value }))}
                  />
                )}
              </div>

              {/* 2. Reason / Kharchi Note */}
              <div className="exp-form-field">
                <label className="exp-form-label" htmlFor="exp-input-reason">Reason / Kharchi *</label>
                {isReadOnly ? (
                  <div className="exp-read-field" style={{ minHeight: 56, alignItems: 'flex-start', paddingTop: '0.6rem' }}>
                    {formData.description || '—'}
                  </div>
                ) : (
                  <textarea
                    id="exp-input-reason"
                    className="exp-modal-textarea"
                    rows={2}
                    required
                    placeholder="Describe the expense or reason for kharchi..."
                    value={formData.description}
                    onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
                  />
                )}
              </div>

              {/* 3. Quick Tags */}
              <div className="exp-form-field">
                <label className="exp-form-label">Quick Tags</label>
                <div className="exp-tags-row">
                  {QUICK_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      disabled={isReadOnly}
                      className={`exp-tag-pill ${formData.selectedTag === tag ? 'active' : ''}`}
                      onClick={() => toggleTag(tag)}
                      id={`exp-tag-${tag.toLowerCase()}`}
                    >
                      <Tag size={11} />
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Amount */}
              <div className="exp-form-field">
                <label className="exp-form-label" htmlFor="exp-input-amount">Amount (Rs) *</label>
                {isReadOnly ? (
                  <div className="exp-amount-display">
                    <span className="exp-amount-rs">Rs.</span>
                    <span className="exp-amount-val">{(Number(formData.amount) || 0).toLocaleString('en-IN')}</span>
                  </div>
                ) : (
                  <div className="exp-amount-wrap">
                    <span className="exp-rs-prefix">Rs.</span>
                    <input
                      id="exp-input-amount"
                      type="number"
                      min={1}
                      required
                      className="exp-modal-input exp-amount-input"
                      placeholder="0"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData((f) => ({
                          ...f,
                          amount: e.target.value === '' ? '' : Number(e.target.value),
                        }))
                      }
                    />
                  </div>
                )}
              </div>

              {/* 5. Receipt Upload */}
              <div className="exp-form-field">
                <label className="exp-form-label">Receipt / Photo (Optional)</label>
                {isReadOnly ? (
                  <div className="exp-receipt-display">
                    {formData.receiptFileName ? (
                      <span className="exp-receipt-name">
                        <Receipt size={13} /> {formData.receiptFileName}
                      </span>
                    ) : (
                      <span className="exp-na-badge">N/A</span>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="exp-upload-row">
                      <button
                        type="button"
                        className="exp-upload-btn"
                        onClick={() => fileInputRef.current?.click()}
                        id="exp-btn-upload"
                      >
                        <Upload size={14} /> Upload File
                      </button>
                      <button
                        type="button"
                        className="exp-upload-btn"
                        onClick={() => {
                          const inp = document.createElement('input');
                          inp.type = 'file';
                          inp.accept = 'image/*';
                          inp.capture = 'environment';
                          inp.onchange = (e) => {
                            const file = (e.target as HTMLInputElement).files?.[0];
                            if (file) setFormData((f) => ({ ...f, receiptFileName: file.name }));
                          };
                          inp.click();
                        }}
                        id="exp-btn-camera"
                      >
                        <Camera size={14} /> Open Camera
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        style={{ display: 'none' }}
                        onChange={handleFileSelect}
                      />
                    </div>
                    {formData.receiptFileName && (
                      <div className="exp-file-chosen">
                        <Receipt size={12} /> {formData.receiptFileName}
                        <button
                          type="button"
                          className="exp-file-remove"
                          onClick={() => setFormData((f) => ({ ...f, receiptFileName: '' }))}
                        >
                          <X size={11} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </form>

            {/* ── Pinned Footer (Fixed Outside Form, Matching Warehouse Template) ── */}
            <div className="exp-modal-footer">
              {modalMode === 'view' ? (
                // In View Mode: [ Delete ] [ Close ] [ Edit ]
                <>
                  <button
                    key="btn-view-delete"
                    type="button"
                    className="btn-danger-pill"
                    onClick={handleDeleteExpense}
                    id="exp-btn-delete"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                  <button
                    key="btn-view-close"
                    type="button"
                    className="btn btn-ghost exp-footer-btn"
                    onClick={handleCloseModal}
                    id="exp-btn-close"
                  >
                    Close
                  </button>
                  <button
                    key="btn-view-edit"
                    type="button"
                    className="btn btn-primary exp-footer-btn"
                    onClick={handleSwitchToEdit}
                    id="exp-btn-edit"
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
                    onClick={handleDeleteExpense}
                    style={{ marginRight: 'auto' }}
                    id="exp-btn-delete-edit"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                  <button
                    key="btn-edit-cancel"
                    type="button"
                    className="btn btn-ghost exp-footer-btn"
                    onClick={handleCancelEdit}
                    id="exp-btn-cancel-edit"
                  >
                    Cancel
                  </button>
                  <button
                    key="btn-edit-save"
                    type="submit"
                    form="exp-expense-form"
                    className="btn btn-primary exp-footer-btn"
                    disabled={isSaving || !formData.description || !formData.amount}
                    id="exp-btn-save-edit"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                // In Add Mode: [ Close ] [ Add Expense ]
                <>
                  <button
                    key="btn-add-close"
                    type="button"
                    className="btn btn-ghost exp-footer-btn"
                    onClick={handleCloseModal}
                    id="exp-btn-cancel-add"
                  >
                    Close
                  </button>
                  <button
                    key="btn-add-save"
                    type="submit"
                    form="exp-expense-form"
                    className="btn btn-primary exp-footer-btn"
                    disabled={isSaving || !formData.description || !formData.amount}
                    id="exp-btn-save"
                  >
                    {isSaving ? 'Adding...' : 'Add Expense'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .exp-page-container { display: flex; flex-direction: column; gap: 1.25rem; }

        /* Header */
        .exp-header-row {
          display: flex; flex-wrap: wrap; align-items: flex-start;
          justify-content: space-between; gap: 1.25rem;
          padding-bottom: 1.25rem; border-bottom: 1px solid var(--clr-border);
        }
        .exp-main-title { font-size: 1.75rem; font-weight: 800; color: var(--clr-text-primary); letter-spacing: -0.02em; margin: 0; }
        .exp-subtitle { font-size: 0.8125rem; color: var(--clr-text-muted); margin-top: 0.25rem; }
        .exp-header-kpis { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }

        /* KPI Cards */
        .exp-kpi-card {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          background: linear-gradient(135deg, rgba(245,158,11,0.1), rgba(251,191,36,0.04));
          border: 1.5px solid rgba(245,158,11,0.35); border-radius: 12px;
          padding: 0.5rem 1.25rem; min-width: 140px;
          box-shadow: 0 2px 8px rgba(245,158,11,0.06);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .exp-kpi-card:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(245,158,11,0.14); }
        .exp-kpi-card--total {
          background: linear-gradient(135deg, rgba(220,38,38,0.08), rgba(239,68,68,0.03));
          border-color: rgba(220,38,38,0.3);
          box-shadow: 0 2px 8px rgba(220,38,38,0.06);
        }
        .exp-kpi-card--total:hover { box-shadow: 0 4px 14px rgba(220,38,38,0.12); }
        .exp-kpi-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--clr-warning); }
        .exp-kpi-label--total { color: var(--clr-danger); }
        .exp-kpi-number { font-size: 1.5rem; font-weight: 900; line-height: 1.1; color: var(--clr-text-primary); font-family: monospace; }
        .exp-kpi-sub { font-size: 0.6875rem; font-weight: 600; color: var(--clr-text-muted); }

        /* Controls */
        .exp-controls-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; }
        .exp-search-box {
          position: relative; display: flex; align-items: center;
          flex: 1; max-width: 400px;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03); transition: border-color 150ms ease;
        }
        .exp-search-box:focus-within { border-color: var(--clr-accent); }
        .exp-search-icon { position: absolute; left: 0.875rem; color: var(--clr-text-muted); pointer-events: none; }
        .exp-search-input { width: 100%; height: 40px; padding: 0 2.5rem 0 2.5rem; background: transparent; border: none; font-size: 0.875rem; color: var(--clr-text-primary); outline: none; }
        .exp-search-clear { position: absolute; right: 0.75rem; background: none; border: none; color: var(--clr-text-muted); cursor: pointer; padding: 2px; }
        .exp-controls-right { display: flex; align-items: center; gap: 0.75rem; }
        .exp-date-box { position: relative; }
        .exp-date-btn {
          display: flex; align-items: center; gap: 0.4rem; height: 40px;
          padding: 0 0.95rem; background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
          color: var(--clr-text-primary); font-size: 0.8125rem; font-weight: 700; cursor: pointer;
          white-space: nowrap; transition: border-color 120ms ease;
        }
        .exp-date-btn:hover { border-color: var(--clr-accent); color: var(--clr-accent); }
        .exp-date-arrow { color: var(--clr-text-muted); transition: transform 150ms ease; }
        .exp-date-arrow.open { transform: rotate(180deg); }
        .exp-date-dropdown {
          position: absolute; top: calc(100% + 4px); right: 0; z-index: 50;
          min-width: 150px; background: var(--clr-bg-card);
          border: 1.5px solid var(--clr-border); border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.15); padding: 0.35rem;
          display: flex; flex-direction: column; gap: 2px;
        }
        .exp-date-item {
          padding: 0.45rem 0.65rem; background: none; border: none; border-radius: 6px;
          color: var(--clr-text-primary); font-size: 0.8125rem; cursor: pointer; text-align: left;
        }
        .exp-date-item:hover { background: var(--clr-bg-elevated); }
        .exp-date-item.active { background: rgba(79,70,229,0.1); color: var(--clr-accent); font-weight: 700; }
        .exp-btn-add { display: flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1.25rem; font-weight: 700; border-radius: 10px; white-space: nowrap; }

        /* Table */
        .exp-table-card { background: var(--clr-bg-card); border: 1.5px solid var(--clr-border); border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
        .exp-table-scroll { width: 100%; overflow-x: auto; }
        .exp-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; text-align: left; }
        .exp-table thead th { background: var(--clr-bg-elevated); padding: 0.875rem 1rem; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--clr-text-secondary); border-bottom: 1.5px solid var(--clr-border); white-space: nowrap; }
        .exp-table-row { border-bottom: 1px solid var(--clr-border); transition: background 100ms ease; }
        .exp-table-row:hover { background: var(--clr-bg-elevated); }
        .exp-table td { padding: 0.875rem 1rem; vertical-align: middle; }
        .exp-amount-cell { font-weight: 900; font-family: monospace; font-size: 1rem; color: var(--clr-text-primary); }
        .exp-desc-text { font-weight: 600; color: var(--clr-text-primary); font-size: 0.875rem; }
        .exp-person-sub { font-size: 0.72rem; color: var(--clr-text-muted); margin-top: 2px; }
        .exp-cat-tag { display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.75rem; font-weight: 700; background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); padding: 2px 8px; border-radius: 6px; color: var(--clr-text-secondary); }
        .exp-receipt-yes { display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.75rem; font-weight: 700; color: #16a34a; }
        .exp-na-cell { font-size: 0.75rem; font-weight: 700; color: var(--clr-text-muted); background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); padding: 2px 6px; border-radius: 5px; }
        .exp-status-pill { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 2px 9px; border-radius: 6px; }
        .exp-status--pending  { background: rgba(245,158,11,0.12); color: #d97706; }
        .exp-status--approved { background: rgba(22,163,74,0.12); color: #16a34a; }
        .exp-status--rejected { background: rgba(220,38,38,0.12); color: #dc2626; }
        .exp-status--paid     { background: rgba(79,70,229,0.12); color: var(--clr-accent); }
        .exp-date-col { font-size: 0.82rem; color: var(--clr-text-secondary); white-space: nowrap; }
        .exp-status-cell { text-align: center; padding: 2.5rem 1rem; color: var(--clr-text-muted); }
        .exp-empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }
        .exp-empty-sub { font-size: 0.8rem; color: var(--clr-text-muted); }
        .btn-view-pill {
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          color: var(--clr-text-primary); padding: 0.25rem 0.875rem;
          border-radius: 99px; font-weight: 700; font-size: 0.75rem; cursor: pointer;
          transition: all 120ms ease;
        }
        .btn-view-pill:hover { border-color: var(--clr-accent); color: var(--clr-accent); }

        /* Modal Dialog */
        .exp-modal-overlay {
          position: fixed; inset: 0; z-index: 70;
          background: rgba(0,0,0,0.65); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .exp-modal-card {
          width: 100%; max-width: 500px; max-height: 90vh;
          display: flex; flex-direction: column; overflow: hidden;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 18px; box-shadow: 0 16px 40px rgba(0,0,0,0.22);
        }
        .exp-modal-header {
          flex-shrink: 0; display: flex; align-items: center;
          justify-content: space-between; padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--clr-border); background: var(--clr-bg-card); z-index: 2;
        }
        .exp-modal-header-left { display: flex; align-items: center; gap: 0.5rem; }
        .exp-modal-icon { color: var(--clr-accent); }
        .exp-modal-title { font-size: 1.1rem; font-weight: 800; color: var(--clr-text-primary); margin: 0; }
        .exp-mode-badge { font-size: 0.6875rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; }
        .exp-view-badge { background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); color: var(--clr-text-muted); }
        .exp-edit-badge { background: rgba(79,70,229,0.12); border: 1px solid var(--clr-accent); color: var(--clr-accent); }
        .exp-modal-close-btn {
          background: none; border: none; color: var(--clr-text-muted); cursor: pointer;
          padding: 4px; display: flex; align-items: center; border-radius: 6px;
        }
        .exp-modal-close-btn:hover { color: var(--clr-text-primary); background: var(--clr-bg-elevated); }
        .exp-modal-body {
          flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
          padding: 1.25rem; display: flex; flex-direction: column; gap: 1rem;
          scrollbar-width: thin; scrollbar-color: var(--clr-border) transparent;
        }
        .exp-modal-body::-webkit-scrollbar { width: 6px; }
        .exp-modal-body::-webkit-scrollbar-thumb { background: var(--clr-border); border-radius: 99px; }
        .exp-modal-footer {
          flex-shrink: 0; display: flex; align-items: center; justify-content: flex-end;
          gap: 0.65rem; padding: 0.85rem 1.25rem;
          border-top: 1px solid var(--clr-border); background: var(--clr-bg-card); z-index: 2;
        }
        .exp-footer-btn { min-width: 80px; padding: 0.45rem 0.9rem; font-weight: 700; border-radius: 8px; display: flex; align-items: center; gap: 0.3rem; }
        .btn-danger-pill {
          display: flex; align-items: center; gap: 0.35rem;
          background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.3);
          color: #dc2626; padding: 0.45rem 0.95rem; border-radius: 8px;
          font-weight: 700; font-size: 0.8125rem; cursor: pointer;
        }
        .btn-danger-pill:hover { background: rgba(220,38,38,0.15); }
        .exp-view-meta { display: flex; align-items: center; gap: 0.65rem; background: var(--clr-bg-elevated); padding: 0.6rem 0.85rem; border-radius: 8px; border: 1px solid var(--clr-border); }
        .exp-code { font-family: monospace; font-weight: 800; font-size: 0.875rem; }
        .exp-status-badge { font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 5px; }
        .exp-status--pending  { background: rgba(245,158,11,0.12); color: #d97706; }
        .exp-status--approved { background: rgba(22,163,74,0.12); color: #16a34a; }
        .exp-status--rejected { background: rgba(220,38,38,0.12); color: #dc2626; }
        .exp-status--paid     { background: rgba(79,70,229,0.12); color: var(--clr-accent); }
        .exp-meta-date { margin-left: auto; font-size: 0.72rem; color: var(--clr-text-muted); }
        .exp-form-field { display: flex; flex-direction: column; gap: 0.35rem; }
        .exp-form-label { font-size: 0.75rem; font-weight: 700; color: var(--clr-text-secondary); }
        .exp-modal-input {
          width: 100%; height: 42px;
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          border-radius: 8px; padding: 0 0.875rem;
          font-size: 0.875rem; color: var(--clr-text-primary); outline: none; font-family: inherit;
        }
        .exp-modal-input:focus { border-color: var(--clr-accent); }
        .exp-modal-textarea {
          width: 100%; background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border); border-radius: 8px;
          padding: 0.65rem 0.875rem; font-size: 0.875rem;
          color: var(--clr-text-primary); outline: none; font-family: inherit; resize: none;
        }
        .exp-modal-textarea:focus { border-color: var(--clr-accent); }
        .exp-read-field {
          width: 100%; min-height: 42px; display: flex; align-items: center;
          background: var(--clr-bg-base); border: 1.5px solid var(--clr-border);
          border-radius: 8px; padding: 0 0.875rem;
          font-size: 0.875rem; color: var(--clr-text-primary);
        }
        .exp-tags-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .exp-tag-pill {
          display: flex; align-items: center; gap: 0.3rem;
          padding: 0.35rem 0.75rem; border-radius: 99px;
          border: 1.5px solid var(--clr-border); background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary); font-size: 0.8rem; font-weight: 700; cursor: pointer;
          transition: all 120ms ease;
        }
        .exp-tag-pill:hover:not(:disabled) { border-color: var(--clr-accent); color: var(--clr-accent); }
        .exp-tag-pill.active { border-color: var(--clr-accent); background: rgba(79,70,229,0.12); color: var(--clr-accent); }
        .exp-tag-pill:disabled { opacity: 0.85; cursor: default; }
        .exp-amount-wrap { display: flex; align-items: center; }
        .exp-rs-prefix {
          display: flex; align-items: center; justify-content: center;
          height: 42px; padding: 0 0.85rem;
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          border-right: none; border-radius: 8px 0 0 8px;
          font-size: 0.875rem; font-weight: 700; color: var(--clr-text-secondary);
        }
        .exp-amount-input { border-radius: 0 8px 8px 0 !important; }
        .exp-amount-display {
          display: flex; align-items: baseline; gap: 0.35rem;
          padding: 0.6rem 0.875rem;
          background: var(--clr-bg-base); border: 1.5px solid var(--clr-border); border-radius: 8px;
        }
        .exp-amount-rs { font-size: 0.8rem; font-weight: 700; color: var(--clr-text-secondary); }
        .exp-amount-val { font-size: 1.25rem; font-weight: 900; font-family: monospace; color: var(--clr-accent); }
        .exp-upload-row { display: flex; gap: 0.5rem; }
        .exp-upload-btn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          height: 40px; border: 1.5px solid var(--clr-border); border-radius: 8px;
          background: var(--clr-bg-elevated); color: var(--clr-text-secondary);
          font-size: 0.8125rem; font-weight: 700; cursor: pointer; transition: all 120ms ease;
        }
        .exp-upload-btn:hover { border-color: var(--clr-accent); color: var(--clr-accent); }
        .exp-file-chosen {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.78rem; color: var(--clr-text-secondary);
          background: var(--clr-bg-elevated); padding: 0.4rem 0.7rem;
          border-radius: 6px; border: 1px solid var(--clr-border);
        }
        .exp-file-remove {
          margin-left: auto; background: none; border: none; color: var(--clr-text-muted);
          cursor: pointer; padding: 1px;
        }
        .exp-receipt-display { display: flex; align-items: center; gap: 0.5rem; }
        .exp-receipt-name { display: flex; align-items: center; gap: 0.35rem; font-size: 0.82rem; color: var(--clr-text-secondary); }
        .exp-na-badge {
          display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 2px 8px;
          background: var(--clr-bg-elevated); border: 1px solid var(--clr-border);
          border-radius: 5px; color: var(--clr-text-muted);
        }
      `}</style>
    </div>
  );
}
