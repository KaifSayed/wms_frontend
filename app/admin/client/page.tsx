'use client';

import React, { useState, useMemo } from 'react';
import {
  Search, Plus, X, Eye, Users, AlertCircle, TrendingUp,
  Upload, Edit2, Trash2, Phone, MapPin, CreditCard, BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import {
  useGetClients,
  useCreateClient,
  useUpdateClient,
  useDeleteClient,
  Client,
} from '../../../hooks/useClients';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */
interface ClientFormData {
  name: string;
  shopName: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  creditLimit: number | '';
  creditPeriod: number | '';
  notes: string;
  hasAadhar: boolean;
  aadharFileName: string;
}

const EMPTY_FORM: ClientFormData = {
  name: '',
  shopName: '',
  phone: '',
  whatsapp: '',
  address: '',
  city: '',
  creditLimit: '',
  creditPeriod: '',
  notes: '',
  hasAadhar: false,
  aadharFileName: '',
};

/* ------------------------------------------------------------------ */
/*  Client Modal (3-Mode: Add / View / Edit)                           */
/* ------------------------------------------------------------------ */
function ClientModal({
  onClose,
  onSave,
  onDelete,
  initialMode = 'add',
  viewData,
}: {
  onClose: () => void;
  onSave: (form: ClientFormData, id?: string) => Promise<void>;
  onDelete?: () => Promise<void>;
  initialMode?: 'add' | 'view';
  viewData?: Client | null;
}) {
  const [mode, setMode] = useState<'add' | 'view' | 'edit'>(initialMode);
  const [form, setForm] = useState<ClientFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const isReadOnly = mode === 'view';

  React.useEffect(() => {
    if (viewData && mode !== 'add') {
      setForm({
        name: viewData.name || '',
        shopName: viewData.shopName || '',
        phone: viewData.phone || '',
        whatsapp: viewData.whatsapp || '',
        address: viewData.address || '',
        city: viewData.city || '',
        creditLimit: viewData.creditLimit ?? '',
        creditPeriod: viewData.creditPeriod ?? '',
        notes: viewData.notes || '',
        hasAadhar: false,
        aadharFileName: '',
      });
    }
  }, [viewData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        creditLimit: Number(form.creditLimit) || 0,
        creditPeriod: Number(form.creditPeriod) || 30,
      };
      await onSave(payload as any, viewData?._id);
    }
    catch (err: any) { alert(err.response?.data?.message || err.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleCancelEdit = () => {
    if (viewData) {
      setForm({
        name: viewData.name || '',
        shopName: viewData.shopName || '',
        phone: viewData.phone || '',
        whatsapp: viewData.whatsapp || '',
        address: viewData.address || '',
        city: viewData.city || '',
        creditLimit: viewData.creditLimit ?? '',
        creditPeriod: viewData.creditPeriod ?? '',
        notes: viewData.notes || '',
        hasAadhar: false,
        aadharFileName: '',
      });
    }
    setMode('view');
  };

  const handleDelete = async () => {
    if (!confirm(`Delete client "${viewData?.name}"? This cannot be undone.`)) return;
    setDeleting(true);
    try { await onDelete!(); }
    catch (err: any) { alert(err.response?.data?.message || err.message || 'Failed to delete'); }
    finally { setDeleting(false); }
  };

  const handleAadharSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setForm((f) => ({ ...f, hasAadhar: true, aadharFileName: file.name }));
  };

  const set = <K extends keyof ClientFormData>(k: K, v: ClientFormData[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  /* Credit utilisation (view/edit mode) */
  const utilPct = viewData && viewData.creditLimit > 0
    ? Math.min(Math.round((viewData.currentOutstanding / viewData.creditLimit) * 100), 100)
    : 0;
  const utilColor = utilPct > 80 ? 'var(--clr-danger)' : utilPct > 50 ? 'var(--clr-warning)' : 'var(--clr-success)';

  return (
    <div className="cl-modal-overlay">
      <div className="cl-modal-card" id="modal-client-form">
        {/* ── Pinned Header ── */}
        <div className="cl-modal-header">
          <div className="cl-modal-header-left">
            <Users size={16} className="cl-modal-icon" />
            <h2 className="cl-modal-title">
              {mode === 'add' ? 'Add New Client'
                : mode === 'edit' ? 'Edit Client'
                : viewData?.name || 'Client Details'}
            </h2>
            {mode === 'view' && <span className="cl-mode-badge cl-view-badge">VIEW</span>}
            {mode === 'edit' && <span className="cl-mode-badge cl-edit-badge">EDIT</span>}
          </div>
          <button type="button" className="cl-modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable Body ── */}
        <form onSubmit={handleSave} style={{ display: 'contents' }}>
          <div className="cl-modal-body">

            {/* View mode: client code + credit score */}
            {viewData && mode !== 'add' && (
              <div className="cl-view-meta">
                <span className="cl-code-badge">{viewData.clientCode}</span>
                <span className={`cl-score-badge score-${viewData.creditScore?.toLowerCase()}`}>
                  {viewData.creditScore}
                </span>
                <span className="cl-active-badge">{viewData.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            )}

            {/* Credit utilisation bar (view/edit) */}
            {viewData && mode !== 'add' && (
              <div className="cl-util-section">
                <div className="cl-util-header">
                  <span style={{ color: 'var(--clr-text-secondary)', fontSize: '0.75rem' }}>
                    Outstanding: <strong style={{ color: 'var(--clr-warning)' }}>
                      {formatCurrencyINR(viewData.currentOutstanding)}
                    </strong>
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)' }}>
                    Limit: {formatCurrencyINR(viewData.creditLimit)} ({utilPct}% used)
                  </span>
                </div>
                <div className="cl-util-bar-track">
                  <div
                    className="cl-util-bar-fill"
                    style={{ width: `${utilPct}%`, background: utilColor }}
                  />
                </div>
              </div>
            )}

            {/* Section: Personal / Shop Info */}
            <div className="cl-section-title">Identity</div>

            {/* Name */}
            <div className="cl-form-field">
              <label className="cl-form-label">Person or Shop's Name *</label>
              {isReadOnly ? (
                <div className="cl-read-field">{form.name || '—'}</div>
              ) : (
                <input
                  id="cl-input-name"
                  type="text"
                  className="cl-modal-input"
                  required
                  placeholder="e.g. Ramesh Patel / Patel Silk House"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              )}
            </div>

            {/* Shop Name (Optional) */}
            <div className="cl-form-field">
              <label className="cl-form-label">Shop Name (Optional)</label>
              {isReadOnly ? (
                <div className="cl-read-field">{form.shopName || '—'}</div>
              ) : (
                <input
                  id="cl-input-shop"
                  type="text"
                  className="cl-modal-input"
                  placeholder="e.g. Patel Silk House"
                  value={form.shopName}
                  onChange={(e) => set('shopName', e.target.value)}
                />
              )}
            </div>

            {/* Phone */}
            <div className="cl-form-field">
              <label className="cl-form-label">Phone Number *</label>
              {isReadOnly ? (
                <div className="cl-read-field">
                  <Phone size={13} className="cl-field-icon" />
                  +91 {form.phone}
                </div>
              ) : (
                <div className="cl-phone-row">
                  <div className="cl-phone-prefix">+91</div>
                  <input
                    id="cl-input-phone"
                    type="tel"
                    className="cl-modal-input cl-phone-input"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </div>
              )}
            </div>

            {/* Address */}
            <div className="cl-form-field">
              <label className="cl-form-label">Address</label>
              {isReadOnly ? (
                <div className="cl-read-field" style={{ minHeight: 56, alignItems: 'flex-start', paddingTop: '0.6rem' }}>
                  <MapPin size={13} className="cl-field-icon" style={{ marginTop: 2 }} />
                  <span>{form.address ? `${form.address}${form.city ? ', ' + form.city : ''}` : '—'}</span>
                </div>
              ) : (
                <>
                  <input
                    id="cl-input-address"
                    type="text"
                    className="cl-modal-input"
                    placeholder="Street address / locality"
                    value={form.address}
                    onChange={(e) => set('address', e.target.value)}
                  />
                  <input
                    id="cl-input-city"
                    type="text"
                    className="cl-modal-input"
                    style={{ marginTop: '0.4rem' }}
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => set('city', e.target.value)}
                  />
                </>
              )}
            </div>

            {/* Aadhar */}
            <div className="cl-form-field">
              <label className="cl-form-label">Aadhar Photo (Trust Verification)</label>
              {isReadOnly ? (
                <div className="cl-aadhar-status">
                  <span className={`cl-aadhar-badge ${form.hasAadhar || (viewData as any)?.aadharImage ? 'verified' : 'no'}`}>
                    {form.hasAadhar || (viewData as any)?.aadharImage ? '✓ Uploaded' : 'Not Uploaded'}
                  </span>
                </div>
              ) : (
                <>
                  <label className="cl-upload-btn" htmlFor="cl-aadhar-input" id="cl-btn-upload-aadhar">
                    <Upload size={14} /> Upload Aadhar Photo
                  </label>
                  <input
                    id="cl-aadhar-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleAadharSelect}
                  />
                  {form.aadharFileName && (
                    <div className="cl-file-chosen">
                      <span>📄 {form.aadharFileName}</span>
                      <button type="button" className="cl-file-remove" onClick={() => set('aadharFileName', '')}>
                        <X size={11} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Section: Credit Info */}
            <div className="cl-section-title" style={{ marginTop: '0.25rem' }}>
              <CreditCard size={12} /> Credit Settings
            </div>

            <div className="cl-two-col">
              <div className="cl-form-field">
                <label className="cl-form-label">Credit Limit (Rs)</label>
                {isReadOnly ? (
                  <div className="cl-read-field">{formatCurrencyINR(Number(form.creditLimit) || 0)}</div>
                ) : (
                  <input
                    id="cl-input-credit-limit"
                    type="number"
                    className="cl-modal-input"
                    min={0}
                    placeholder="0"
                    value={form.creditLimit === 0 ? '' : form.creditLimit}
                    onChange={(e) => set('creditLimit', e.target.value === '' ? '' : Number(e.target.value))}
                  />
                )}
              </div>
              <div className="cl-form-field">
                <label className="cl-form-label">Credit Period (days)</label>
                {isReadOnly ? (
                  <div className="cl-read-field">{Number(form.creditPeriod) || 0} days</div>
                ) : (
                  <input
                    id="cl-input-credit-period"
                    type="number"
                    className="cl-modal-input"
                    min={0}
                    max={365}
                    placeholder="30"
                    value={form.creditPeriod === 0 ? '' : form.creditPeriod}
                    onChange={(e) => set('creditPeriod', e.target.value === '' ? '' : Number(e.target.value))}
                  />
                )}
              </div>
            </div>

            {/* Notes */}
            {(!isReadOnly || form.notes) && (
              <div className="cl-form-field">
                <label className="cl-form-label">Notes</label>
                {isReadOnly ? (
                  <div className="cl-read-field">{form.notes || '—'}</div>
                ) : (
                  <textarea
                    id="cl-input-notes"
                    className="cl-modal-textarea"
                    rows={2}
                    placeholder="Any additional notes about this client..."
                    value={form.notes}
                    onChange={(e) => set('notes', e.target.value)}
                  />
                )}
              </div>
            )}

          </div>

          {/* ── Pinned Footer (Matching Warehouse Template) ── */}
          <div className="cl-modal-footer">
            {mode === 'view' ? (
              // In View Mode: [ Delete ] [ Ledger ] [ Close ] [ Edit ]
              <>
                <button
                  type="button"
                  className="btn-danger-pill"
                  onClick={handleDelete}
                  disabled={deleting}
                  id="cl-btn-delete"
                >
                  <Trash2 size={13} /> {deleting ? 'Deleting...' : 'Delete'}
                </button>
                {viewData && (
                  <Link
                    href={`/admin/client/${viewData._id}`}
                    className="btn btn-secondary cl-footer-btn"
                    style={{ textDecoration: 'none' }}
                    id="cl-btn-ledger"
                  >
                    <BookOpen size={13} /> Ledger
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-ghost cl-footer-btn"
                  onClick={onClose}
                  id="cl-btn-close"
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary cl-footer-btn"
                  onClick={() => setMode('edit')}
                  id="cl-btn-edit"
                >
                  <Edit2 size={13} /> Edit
                </button>
              </>
            ) : mode === 'edit' ? (
              // In Edit Mode: [ Delete ] [ Cancel ] [ Save Changes ]
              <>
                <button
                  type="button"
                  className="btn-danger-pill"
                  onClick={handleDelete}
                  disabled={deleting}
                  style={{ marginRight: 'auto' }}
                  id="cl-btn-delete-edit"
                >
                  <Trash2 size={13} /> Delete
                </button>
                <button
                  type="button"
                  className="btn btn-ghost cl-footer-btn"
                  onClick={handleCancelEdit}
                  id="cl-btn-cancel-edit"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary cl-footer-btn"
                  disabled={saving || !form.name.trim() || !form.phone.trim()}
                  id="cl-btn-save-edit"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              // In Add Mode: [ Close ] [ Add Client ]
              <>
                <button type="button" className="btn btn-ghost cl-footer-btn" onClick={onClose} id="cl-btn-cancel-add">
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-primary cl-footer-btn"
                  disabled={saving || !form.name.trim() || !form.phone.trim()}
                  id="cl-btn-save"
                >
                  {saving ? 'Adding...' : 'Add Client'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      <style jsx>{`
        .cl-modal-overlay {
          position: fixed; inset: 0; z-index: 70;
          background: rgba(0,0,0,0.65); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .cl-modal-card {
          width: 100%; max-width: 500px; max-height: 90vh;
          display: flex; flex-direction: column; overflow: hidden;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 18px; box-shadow: 0 16px 40px rgba(0,0,0,0.22);
        }
        .cl-modal-header {
          flex-shrink: 0; display: flex; align-items: center;
          justify-content: space-between; padding: 1.1rem 1.25rem;
          border-bottom: 1px solid var(--clr-border); background: var(--clr-bg-card); z-index: 2;
        }
        .cl-modal-header-left { display: flex; align-items: center; gap: 0.5rem; }
        .cl-modal-icon { color: var(--clr-accent); }
        .cl-modal-title { font-size: 1.1rem; font-weight: 800; color: var(--clr-text-primary); margin: 0; }
        .cl-mode-badge { font-size: 0.6875rem; font-weight: 800; padding: 2px 7px; border-radius: 4px; }
        .cl-view-badge { background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); color: var(--clr-text-muted); }
        .cl-edit-badge { background: rgba(79,70,229,0.12); border: 1px solid var(--clr-accent); color: var(--clr-accent); }
        .cl-modal-close-btn {
          background: none; border: none; color: var(--clr-text-muted); cursor: pointer;
          padding: 4px; display: flex; align-items: center; border-radius: 6px;
        }
        .cl-modal-close-btn:hover { color: var(--clr-text-primary); background: var(--clr-bg-elevated); }
        .cl-modal-body {
          flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden;
          padding: 1.25rem; display: flex; flex-direction: column; gap: 0.9rem;
          scrollbar-width: thin; scrollbar-color: var(--clr-border) transparent;
        }
        .cl-modal-body::-webkit-scrollbar { width: 6px; }
        .cl-modal-body::-webkit-scrollbar-thumb { background: var(--clr-border); border-radius: 99px; }
        .cl-modal-footer {
          flex-shrink: 0; display: flex; align-items: center; justify-content: flex-end;
          flex-wrap: wrap; gap: 0.5rem; padding: 0.85rem 1.25rem;
          border-top: 1px solid var(--clr-border); background: var(--clr-bg-card); z-index: 2;
        }
        .cl-footer-btn { min-width: 80px; padding: 0.45rem 0.9rem; font-weight: 700; border-radius: 8px; display: flex; align-items: center; gap: 0.3rem; }
        .btn-danger-pill {
          display: flex; align-items: center; gap: 0.35rem;
          background: rgba(220,38,38,0.08); border: 1px solid rgba(220,38,38,0.3);
          color: #dc2626; padding: 0.45rem 0.95rem; border-radius: 8px;
          font-weight: 700; font-size: 0.8125rem; cursor: pointer;
        }
        .btn-danger-pill:hover { background: rgba(220,38,38,0.15); }
        .cl-view-meta { display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; background: var(--clr-bg-elevated); padding: 0.6rem 0.85rem; border-radius: 8px; border: 1px solid var(--clr-border); }
        .cl-code-badge { font-family: monospace; font-weight: 800; font-size: 0.875rem; background: var(--clr-bg-card); border: 1px solid var(--clr-border); padding: 2px 7px; border-radius: 5px; }
        .cl-score-badge { font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 5px; }
        .score-excellent { background: rgba(22,163,74,0.12); color: #16a34a; }
        .score-good      { background: rgba(79,70,229,0.12); color: var(--clr-accent); }
        .score-fair      { background: rgba(245,158,11,0.12); color: #d97706; }
        .score-poor      { background: rgba(220,38,38,0.12); color: #dc2626; }
        .score-blocked   { background: rgba(220,38,38,0.15); color: #dc2626; }
        .cl-active-badge { margin-left: auto; font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 5px; background: rgba(22,163,74,0.1); color: #16a34a; }
        .cl-util-section { display: flex; flex-direction: column; gap: 0.35rem; }
        .cl-util-header { display: flex; justify-content: space-between; align-items: center; }
        .cl-util-bar-track { background: var(--clr-border); border-radius: 99px; height: 5px; overflow: hidden; }
        .cl-util-bar-fill { height: 100%; border-radius: 99px; transition: width 0.4s ease; }
        .cl-section-title {
          display: flex; align-items: center; gap: 0.35rem;
          font-size: 0.72rem; font-weight: 800; text-transform: uppercase;
          letter-spacing: 0.06em; color: var(--clr-text-muted);
          border-bottom: 1px solid var(--clr-border); padding-bottom: 0.35rem;
        }
        .cl-form-field { display: flex; flex-direction: column; gap: 0.35rem; }
        .cl-form-label { font-size: 0.75rem; font-weight: 700; color: var(--clr-text-secondary); }
        .cl-modal-input {
          width: 100%; height: 42px;
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          border-radius: 8px; padding: 0 0.875rem;
          font-size: 0.875rem; color: var(--clr-text-primary); outline: none; font-family: inherit;
        }
        .cl-modal-input:focus { border-color: var(--clr-accent); }
        .cl-modal-textarea {
          width: 100%; background: var(--clr-bg-elevated);
          border: 1.5px solid var(--clr-border); border-radius: 8px;
          padding: 0.65rem 0.875rem; font-size: 0.875rem;
          color: var(--clr-text-primary); outline: none; font-family: inherit; resize: none;
        }
        .cl-modal-textarea:focus { border-color: var(--clr-accent); }
        .cl-read-field {
          width: 100%; min-height: 42px; display: flex; align-items: center; gap: 0.4rem;
          background: var(--clr-bg-base); border: 1.5px solid var(--clr-border);
          border-radius: 8px; padding: 0 0.875rem;
          font-size: 0.875rem; color: var(--clr-text-primary);
        }
        .cl-field-icon { color: var(--clr-text-muted); flex-shrink: 0; }
        .cl-phone-row { display: flex; }
        .cl-phone-prefix {
          display: flex; align-items: center; justify-content: center;
          height: 42px; padding: 0 0.85rem;
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          border-right: none; border-radius: 8px 0 0 8px;
          font-size: 0.875rem; font-weight: 700; color: var(--clr-text-secondary);
          white-space: nowrap;
        }
        .cl-phone-input { border-radius: 0 8px 8px 0 !important; }
        .cl-upload-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          height: 42px; border: 1.5px dashed var(--clr-border); border-radius: 8px;
          background: var(--clr-bg-elevated); color: var(--clr-text-secondary);
          font-size: 0.8125rem; font-weight: 700; cursor: pointer; transition: all 120ms ease;
        }
        .cl-upload-btn:hover { border-color: var(--clr-accent); color: var(--clr-accent); background: rgba(79,70,229,0.04); }
        .cl-file-chosen {
          display: flex; align-items: center; gap: 0.4rem; margin-top: 0.35rem;
          font-size: 0.78rem; color: var(--clr-text-secondary);
          background: var(--clr-bg-elevated); padding: 0.4rem 0.7rem;
          border-radius: 6px; border: 1px solid var(--clr-border);
        }
        .cl-file-remove { margin-left: auto; background: none; border: none; color: var(--clr-text-muted); cursor: pointer; padding: 1px; }
        .cl-aadhar-status { display: flex; align-items: center; }
        .cl-aadhar-badge { font-size: 0.8rem; font-weight: 700; padding: 0.35rem 0.85rem; border-radius: 6px; }
        .cl-aadhar-badge.verified { background: rgba(22,163,74,0.1); color: #16a34a; border: 1px solid rgba(22,163,74,0.25); }
        .cl-aadhar-badge.no { background: var(--clr-bg-elevated); color: var(--clr-text-muted); border: 1px solid var(--clr-border); }
        .cl-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Clients Page                                                   */
/* ------------------------------------------------------------------ */
export default function ClientsPage() {
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [viewClient, setViewClient] = useState<Client | null>(null);

  const { data: clients = [], isLoading } = useGetClients(search || undefined);
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient(viewClient?._id || '');
  const deleteMutation = useDeleteClient();

  /* KPIs */
  const totalOutstanding = useMemo(
    () => clients.reduce((s, c) => s + (c.currentOutstanding || 0), 0),
    [clients]
  );
  const totalPurchased = useMemo(
    () => clients.reduce((s, c) => s + (c.totalPurchased || 0), 0),
    [clients]
  );

  const handleSave = async (form: ClientFormData, id?: string) => {
    const payload = {
      name: form.name.trim(),
      shopName: form.shopName.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp?.trim() || form.phone.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      creditLimit: Number(form.creditLimit) || 0,
      creditPeriod: Number(form.creditPeriod) || 30,
      notes: form.notes.trim(),
    };

    if (id) {
      await updateMutation.mutateAsync({ id, clientData: payload });
      setViewClient(null);
    } else {
      await createMutation.mutateAsync({
        ...payload,
        currentOutstanding: 0,
        totalPurchased: 0,
        totalPaid: 0,
        creditScore: 'Good',
        isActive: true,
      });
      setIsAddOpen(false);
    }
  };

  const handleDelete = async () => {
    if (!viewClient) return;
    await deleteMutation.mutateAsync(viewClient._id);
    setViewClient(null);
  };

  return (
    <div className="cl-page-container">

      {/* ── HEADER ── */}
      <div className="cl-header-row">
        <div>
          <h1 className="cl-main-title">Clients</h1>
          <p className="cl-subtitle">
            Shop owners, individual vendors, and their credit & payment history.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="cl-header-kpis">
          <div className="cl-kpi-card" id="kpi-active-clients">
            <Users size={16} className="cl-kpi-icon" />
            <div>
              <div className="cl-kpi-label">Active Clients</div>
              <div className="cl-kpi-number">{isLoading ? '—' : clients.length}</div>
              <div className="cl-kpi-sub">Boutiques tracked</div>
            </div>
          </div>
          <div className="cl-kpi-card cl-kpi-card--warning" id="kpi-receivables">
            <AlertCircle size={16} className="cl-kpi-icon cl-kpi-icon--warning" />
            <div>
              <div className="cl-kpi-label cl-kpi-label--warning">Receivables</div>
              <div className="cl-kpi-number">{isLoading ? '—' : formatCurrencyINR(totalOutstanding)}</div>
              <div className="cl-kpi-sub">Uncollected</div>
            </div>
          </div>
          <div className="cl-kpi-card cl-kpi-card--success" id="kpi-volume">
            <TrendingUp size={16} className="cl-kpi-icon cl-kpi-icon--success" />
            <div>
              <div className="cl-kpi-label cl-kpi-label--success">Volume</div>
              <div className="cl-kpi-number">{isLoading ? '—' : formatCurrencyINR(totalPurchased)}</div>
              <div className="cl-kpi-sub">All-time orders</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CONTROLS ── */}
      <div className="cl-controls-row">
        <div className="cl-search-box">
          <Search size={14} className="cl-search-icon" />
          <input
            id="cl-search"
            type="text"
            className="cl-search-input"
            placeholder="Search by name, phone, city, or client code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="cl-search-clear" onClick={() => setSearch('')} type="button">
              <X size={13} />
            </button>
          )}
        </div>
        <button
          id="btn-add-client"
          className="btn btn-primary cl-btn-add"
          onClick={() => setIsAddOpen(true)}
        >
          <Plus size={15} /> Add Client
        </button>
      </div>

      {/* ── CLIENTS TABLE ── */}
      <div className="cl-table-card">
        <div className="cl-table-scroll">
          <table className="cl-table" id="clients-table">
            <thead>
              <tr>
                <th style={{ width: '10%' }}>Id</th>
                <th style={{ width: '22%' }}>Name</th>
                <th style={{ width: '18%' }}>Phone no.</th>
                <th style={{ width: '22%' }}>Address</th>
                <th style={{ width: '12%' }}>Aadhar</th>
                <th style={{ width: '10%' }}>Score</th>
                <th style={{ width: '6%', textAlign: 'center' }}>Edit</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={7} className="cl-status-cell">Loading clients...</td></tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="cl-status-cell">
                    <div className="cl-empty-state">
                      <Users size={32} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                      <p>No clients found.</p>
                      <p className="cl-empty-sub">Click <strong>Add Client</strong> to register a shop owner or vendor.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                clients.map((c) => (
                  <tr key={c._id} className="cl-table-row">
                    <td>
                      <span className="cl-id-badge">{c.clientCode}</span>
                    </td>
                    <td>
                      <div className="cl-client-name">{c.name}</div>
                      {c.shopName && <div className="cl-shop-sub">{c.shopName}</div>}
                    </td>
                    <td>
                      <span className="cl-phone-val">
                        <Phone size={11} className="cl-phone-icon" /> +91 {c.phone || '—'}
                      </span>
                    </td>
                    <td>
                      <div className="cl-address-val">
                        {c.address
                          ? `${c.address}${c.city ? ', ' + c.city : ''}`
                          : <span style={{ color: 'var(--clr-text-muted)' }}>—</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`cl-aadhar-pill ${(c as any).aadharImage ? 'yes' : 'no'}`}>
                        {(c as any).aadharImage ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>
                      <span className={`cl-score-pill score-${c.creditScore?.toLowerCase()}`}>
                        {c.creditScore}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn-view-pill"
                        id={`btn-view-client-${c._id}`}
                        onClick={() => setViewClient(c)}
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

      {/* ── ADD CLIENT MODAL ── */}
      {isAddOpen && (
        <ClientModal
          onClose={() => setIsAddOpen(false)}
          onSave={handleSave}
          initialMode="add"
        />
      )}

      {/* ── VIEW CLIENT MODAL ── */}
      {viewClient && (
        <ClientModal
          onClose={() => setViewClient(null)}
          onSave={handleSave}
          onDelete={handleDelete}
          initialMode="view"
          viewData={viewClient}
        />
      )}

      <style jsx>{`
        .cl-page-container { display: flex; flex-direction: column; gap: 1.25rem; }

        /* Header */
        .cl-header-row {
          display: flex; flex-wrap: wrap; align-items: flex-start;
          justify-content: space-between; gap: 1.25rem;
          padding-bottom: 1.25rem; border-bottom: 1px solid var(--clr-border);
        }
        .cl-main-title { font-size: 1.75rem; font-weight: 800; color: var(--clr-text-primary); letter-spacing: -0.02em; margin: 0; }
        .cl-subtitle { font-size: 0.8125rem; color: var(--clr-text-muted); margin-top: 0.25rem; }
        .cl-header-kpis { display: flex; align-items: stretch; gap: 0.75rem; flex-wrap: wrap; }
        .cl-kpi-card {
          display: flex; align-items: center; gap: 0.75rem;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 12px; padding: 0.75rem 1.1rem;
          min-width: 160px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          transition: transform 150ms ease, box-shadow 150ms ease;
        }
        .cl-kpi-card:hover { transform: translateY(-1px); box-shadow: 0 4px 14px rgba(0,0,0,0.08); }
        .cl-kpi-card--warning { border-color: rgba(245,158,11,0.3); background: linear-gradient(135deg, rgba(245,158,11,0.07), transparent); }
        .cl-kpi-card--success { border-color: rgba(22,163,74,0.3); background: linear-gradient(135deg, rgba(22,163,74,0.07), transparent); }
        .cl-kpi-icon { color: var(--clr-accent); }
        .cl-kpi-icon--warning { color: var(--clr-warning); }
        .cl-kpi-icon--success { color: var(--clr-success); }
        .cl-kpi-label { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--clr-accent); }
        .cl-kpi-label--warning { color: var(--clr-warning); }
        .cl-kpi-label--success { color: var(--clr-success); }
        .cl-kpi-number { font-size: 1.35rem; font-weight: 900; line-height: 1.15; color: var(--clr-text-primary); font-family: monospace; }
        .cl-kpi-sub { font-size: 0.67rem; color: var(--clr-text-muted); }

        /* Controls */
        .cl-controls-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; }
        .cl-search-box {
          position: relative; display: flex; align-items: center;
          flex: 1; max-width: 420px;
          background: var(--clr-bg-card); border: 1.5px solid var(--clr-border);
          border-radius: 10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03); transition: border-color 150ms ease;
        }
        .cl-search-box:focus-within { border-color: var(--clr-accent); }
        .cl-search-icon { position: absolute; left: 0.875rem; color: var(--clr-text-muted); pointer-events: none; }
        .cl-search-input { width: 100%; height: 40px; padding: 0 2.5rem 0 2.5rem; background: transparent; border: none; font-size: 0.875rem; color: var(--clr-text-primary); outline: none; }
        .cl-search-clear { position: absolute; right: 0.75rem; background: none; border: none; color: var(--clr-text-muted); cursor: pointer; padding: 2px; }
        .cl-btn-add { display: flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1.25rem; font-weight: 700; border-radius: 10px; white-space: nowrap; }

        /* Table */
        .cl-table-card { background: var(--clr-bg-card); border: 1.5px solid var(--clr-border); border-radius: 14px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
        .cl-table-scroll { width: 100%; overflow-x: auto; }
        .cl-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; text-align: left; }
        .cl-table thead th { background: var(--clr-bg-elevated); padding: 0.875rem 1rem; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--clr-text-secondary); border-bottom: 1.5px solid var(--clr-border); white-space: nowrap; }
        .cl-table-row { border-bottom: 1px solid var(--clr-border); transition: background 100ms ease; }
        .cl-table-row:hover { background: var(--clr-bg-elevated); }
        .cl-table td { padding: 0.875rem 1rem; vertical-align: middle; }
        .cl-id-badge { font-family: monospace; font-size: 0.8rem; font-weight: 800; background: var(--clr-bg-elevated); border: 1px solid var(--clr-border); padding: 2px 6px; border-radius: 5px; }
        .cl-client-name { font-weight: 700; color: var(--clr-text-primary); }
        .cl-shop-sub { font-size: 0.72rem; color: var(--clr-text-muted); margin-top: 2px; }
        .cl-phone-val { display: inline-flex; align-items: center; gap: 0.3rem; font-family: monospace; font-size: 0.82rem; color: var(--clr-text-secondary); }
        .cl-phone-icon { color: var(--clr-text-muted); }
        .cl-address-val { font-size: 0.82rem; color: var(--clr-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 180px; }
        .cl-aadhar-pill { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; }
        .cl-aadhar-pill.yes { background: rgba(22,163,74,0.1); color: #16a34a; border: 1px solid rgba(22,163,74,0.2); }
        .cl-aadhar-pill.no  { background: var(--clr-bg-elevated); color: var(--clr-text-muted); border: 1px solid var(--clr-border); }
        .cl-score-pill { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 2px 8px; border-radius: 6px; }
        .score-excellent { background: rgba(22,163,74,0.12); color: #16a34a; }
        .score-good      { background: rgba(79,70,229,0.12); color: var(--clr-accent); }
        .score-fair      { background: rgba(245,158,11,0.12); color: #d97706; }
        .score-poor      { background: rgba(220,38,38,0.12); color: #dc2626; }
        .score-blocked   { background: rgba(220,38,38,0.15); color: #dc2626; }
        .cl-status-cell { text-align: center; padding: 2.5rem 1rem; color: var(--clr-text-muted); }
        .cl-empty-state { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; }
        .cl-empty-sub { font-size: 0.8rem; color: var(--clr-text-muted); }
        .btn-view-pill {
          background: var(--clr-bg-elevated); border: 1.5px solid var(--clr-border);
          color: var(--clr-text-primary); padding: 0.25rem 0.875rem;
          border-radius: 99px; font-weight: 700; font-size: 0.75rem; cursor: pointer;
          transition: all 120ms ease;
        }
        .btn-view-pill:hover { border-color: var(--clr-accent); color: var(--clr-accent); }
      `}</style>
    </div>
  );
}
