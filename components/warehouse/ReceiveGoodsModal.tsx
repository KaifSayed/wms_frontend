'use client';

import React, { useState, useEffect } from 'react';
import { X, PackageCheck, AlertCircle } from 'lucide-react';
import { useReceiveGoods } from '../../hooks/useWarehouseStock';
import { Product } from '../../hooks/useProducts';

interface ReceiveGoodsModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  selectedProductId?: string;
}

export default function ReceiveGoodsModal({
  isOpen,
  onClose,
  products,
  selectedProductId,
}: ReceiveGoodsModalProps) {
  const [productId, setProductId] = useState(selectedProductId || (products[0]?._id || ''));
  const [setsReceived, setSetsReceived] = useState<number>(50);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Sync state if selectedProductId or products change when modal opens
  useEffect(() => {
    if (selectedProductId) {
      setProductId(selectedProductId);
    } else if (products.length > 0 && !productId) {
      setProductId(products[0]._id);
    }
  }, [selectedProductId, products, isOpen]);

  const receiveMutation = useReceiveGoods();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!productId) {
      setErrorMsg('Please select a product');
      return;
    }
    if (setsReceived <= 0) {
      setErrorMsg('Sets received must be greater than 0');
      return;
    }

    try {
      await receiveMutation.mutateAsync({
        productId,
        setsReceived: Number(setsReceived),
        notes,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to receive goods. Please try again.');
    }
  };

  return (
    <div className="rg-backdrop" onClick={onClose}>
      <div
        className="rg-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rg-title"
      >
        {/* Header */}
        <div className="rg-header">
          <div className="rg-header-content">
            <div className="rg-icon-wrap">
              <PackageCheck size={18} />
            </div>
            <div>
              <h3 id="rg-title" className="rg-title">Receive Stock (Goods Inward)</h3>
              <p className="rg-subtitle">
                Add finished dress bundles/sets to warehouse stock
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rg-close-btn"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Error banner */}
        {errorMsg && (
          <div className="rg-error-banner">
            <AlertCircle size={15} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="rg-form">
          {/* Product Select */}
          <div className="form-group">
            <label className="form-label">
              Select Product <span className="rg-required">*</span>
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="input rg-select"
              required
            >
              {products.length === 0 ? (
                <option value="">No products available</option>
              ) : (
                products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.productCode} — {p.name} ({p.pieceType})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Sets Received */}
          <div className="form-group">
            <label className="form-label">
              Sets / Bundles Received <span className="rg-required">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={setsReceived}
              onChange={(e) => setSetsReceived(parseInt(e.target.value) || 0)}
              className="input rg-number-input"
              required
            />
            <span className="rg-hint">
              Stock is strictly tracked in SETS (1 set = 1 sellable dress bundle)
            </span>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Notes / Inward Bill Reference</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Batch #B2026-006 received from central karkhana"
              rows={3}
              className="input rg-textarea"
            />
          </div>

          {/* Footer Actions */}
          <div className="rg-footer">
            <button
              type="button"
              onClick={onClose}
              disabled={receiveMutation.isPending}
              className="btn btn-ghost rg-cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={receiveMutation.isPending || products.length === 0}
              className="btn btn-primary rg-submit-btn"
            >
              {receiveMutation.isPending ? 'Receiving...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .rg-backdrop {
          position: fixed;
          inset: 0;
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          animation: rgFadeIn 150ms ease;
        }

        @keyframes rgFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .rg-modal {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 16px;
          width: 100%;
          max-width: 460px;
          box-shadow: var(--shadow-card-hover), 0 20px 30px -10px rgba(0, 0, 0, 0.4);
          overflow: hidden;
          animation: rgScaleIn 180ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes rgScaleIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(6px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .rg-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.125rem 1.25rem;
          border-bottom: 1px solid var(--clr-border);
          background: var(--clr-bg-elevated);
        }

        .rg-header-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .rg-icon-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: var(--clr-accent-glow);
          color: var(--clr-accent);
          flex-shrink: 0;
        }

        .rg-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--clr-text-primary);
          line-height: 1.25;
        }

        .rg-subtitle {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          margin-top: 2px;
        }

        .rg-close-btn {
          background: transparent;
          border: none;
          color: var(--clr-text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px;
          border-radius: 8px;
          transition: background 140ms ease, color 140ms ease;
        }

        .rg-close-btn:hover {
          background: var(--clr-border);
          color: var(--clr-text-primary);
        }

        .rg-error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 1rem 1.25rem 0;
          padding: 0.625rem 0.75rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.25);
          border-radius: 8px;
          color: var(--clr-danger);
          font-size: 0.75rem;
          font-weight: 500;
        }

        .rg-form {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .rg-required {
          color: var(--clr-danger);
        }

        .rg-select {
          width: 100%;
          cursor: pointer;
        }

        .rg-number-input {
          width: 100%;
          font-family: monospace;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .rg-hint {
          display: block;
          font-size: 0.6875rem;
          color: var(--clr-text-muted);
          margin-top: 0.35rem;
        }

        .rg-textarea {
          width: 100%;
          resize: none;
          min-height: 70px;
        }

        .rg-footer {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.75rem;
          padding-top: 0.875rem;
          border-top: 1px solid var(--clr-border);
          margin-top: 0.25rem;
        }

        .rg-cancel-btn {
          padding: 0.5rem 1rem;
          font-size: 0.8125rem;
        }

        .rg-submit-btn {
          padding: 0.5rem 1.25rem;
          font-size: 0.8125rem;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
