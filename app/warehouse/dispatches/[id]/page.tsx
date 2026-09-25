'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Printer, ArrowLeft, ChevronRight, Loader2, FileQuestion } from 'lucide-react';
import { useGetDispatch, useUpdateDispatchStatus } from '../../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';

export default function DispatchDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const { data: dispatch, isLoading } = useGetDispatch(id);
  const updateStatusMutation = useUpdateDispatchStatus(id);

  if (isLoading) {
    return (
      <div className="dp-state-container">
        <Loader2 size={28} className="dp-spinner" />
        <p className="dp-state-text">Loading dispatch details...</p>
        <style jsx>{`
          .dp-state-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 380px;
            gap: 0.75rem;
          }
          .dp-spinner {
            animation: dpSpin 1s linear infinite;
            color: var(--clr-accent);
          }
          @keyframes dpSpin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .dp-state-text {
            font-size: 0.875rem;
            color: var(--clr-text-muted);
          }
        `}</style>
      </div>
    );
  }

  if (!dispatch) {
    return (
      <div className="dp-state-container">
        <FileQuestion size={40} className="dp-notfound-icon" />
        <h2 className="dp-notfound-title">Dispatch Not Found</h2>
        <p className="dp-state-text">The requested dispatch record does not exist or has been removed.</p>
        <Link href="/warehouse/dispatches" className="btn btn-primary dp-back-btn">
          <ArrowLeft size={14} />
          Back to Dispatches
        </Link>
        <style jsx>{`
          .dp-state-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 380px;
            gap: 0.75rem;
            text-align: center;
          }
          .dp-notfound-icon {
            color: var(--clr-text-muted);
            opacity: 0.6;
          }
          .dp-notfound-title {
            font-size: 1.25rem;
            font-weight: 700;
            color: var(--clr-text-primary);
          }
          .dp-state-text {
            font-size: 0.875rem;
            color: var(--clr-text-muted);
            max-width: 320px;
          }
          .dp-back-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            margin-top: 0.5rem;
            padding: 0.5rem 1.125rem;
            font-size: 0.8125rem;
            text-decoration: none;
          }
        `}</style>
      </div>
    );
  }

  const client = dispatch.client;

  const handlePrint = () => {
    window.print();
  };

  const handleStatusChange = async (newStatus: string) => {
    await updateStatusMutation.mutateAsync(newStatus);
  };

  return (
    <div className="dp-wrapper">
      {/* Top action bar - hidden during print */}
      <div className="dp-action-bar print:hidden">
        <div className="dp-breadcrumb">
          <Link href="/warehouse/dispatches" className="dp-bc-link">
            <ArrowLeft size={14} />
            <span>Dispatches</span>
          </Link>
          <ChevronRight size={13} className="dp-bc-sep" />
          <span className="dp-bc-current">{dispatch.dispatchNumber}</span>
        </div>

        <div className="dp-controls">
          {/* Quick status toggle */}
          <div className="dp-status-control">
            <label htmlFor="dispatch-status-select" className="dp-status-label">
              Status:
            </label>
            <select
              id="dispatch-status-select"
              value={dispatch.status}
              disabled={updateStatusMutation.isPending}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="dp-status-select"
            >
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="btn btn-primary dp-print-btn"
            title="Print Challan Slip"
          >
            <Printer size={15} />
            <span>Print Slip</span>
          </button>
        </div>
      </div>

      {/* Printable Delivery Challan / Dispatch Document Card */}
      {/* Kept deliberately with crisp paper aesthetics (pure white background, dark ink) for 1:1 print fidelity */}
      <div className="dp-challan-card">
        {/* Header */}
        <div className="dp-challan-header">
          <div>
            <h1 className="dp-company-name">Khushi NX (Vastra WMS)</h1>
            <p className="dp-company-sub">Wholesale Ethnic Wear & Manufacturing</p>
            <p className="dp-company-contact">Textile Market, Indore, MP | Ph: +91 98765 43210</p>
            <p className="dp-gstin">GSTIN: 23AABCK1234F1Z9</p>
          </div>

          <div className="dp-header-meta">
            <span className="dp-doc-title">Dispatch Delivery Challan</span>
            <span className="dp-doc-num">{dispatch.dispatchNumber}</span>
            <span className="dp-doc-date">Date: {formatDate(dispatch.dispatchDate)}</span>
            <span className={`dp-status-tag dp-status-tag--${dispatch.status.toLowerCase()}`}>
              Status: {dispatch.status}
            </span>
          </div>
        </div>

        {/* Client & Terms Grid */}
        <div className="dp-info-grid">
          <div className="dp-client-col">
            <span className="dp-col-label">Consignee (Billed To):</span>
            <p className="dp-client-name">{client?.name || 'Walk-in Client'}</p>
            {client?.shopName && <p className="dp-client-shop">{client.shopName}</p>}
            {client?.address && (
              <p className="dp-client-addr">
                {client.address}
                {client.city ? `, ${client.city}` : ''}
              </p>
            )}
            <p className="dp-client-phone">Phone: {client?.phone || 'N/A'}</p>
          </div>

          <div className="dp-terms-col">
            <span className="dp-col-label">Payment Terms:</span>
            <p className="dp-term-row">
              <span>Payment Type:</span> <strong>{dispatch.paymentType}</strong>
            </p>
            <p className="dp-term-row">
              <span>Total Invoiced:</span>{' '}
              <strong className="font-mono">{formatCurrencyINR(dispatch.totalAmount)}</strong>
            </p>
            <p className="dp-term-row">
              <span>Paid to Date:</span>{' '}
              <strong className="font-mono text-emerald-700">{formatCurrencyINR(dispatch.amountPaid)}</strong>
            </p>
            <p className="dp-term-row dp-term-row--due">
              <span>Outstanding Due:</span>{' '}
              <strong className="font-mono text-rose-700">
                {formatCurrencyINR(dispatch.amountOutstanding)}
              </strong>
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="dp-table-wrap">
          <table className="dp-table">
            <thead>
              <tr>
                <th className="dp-th dp-th--num">#</th>
                <th className="dp-th">Dress Style & Code</th>
                <th className="dp-th text-right">Quantity (Sets)</th>
                <th className="dp-th text-right">Rate / Set (₹)</th>
                <th className="dp-th text-right">Total Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {dispatch.items.map((item, idx) => {
                const prod = typeof item.product === 'object' ? item.product : null;
                return (
                  <tr key={idx} className="dp-tr">
                    <td className="dp-td dp-td--num font-mono">{idx + 1}</td>
                    <td className="dp-td">
                      <span className="dp-item-name">{prod ? prod.name : 'Dress Item'}</span>
                      {prod?.productCode && (
                        <span className="dp-item-code font-mono">({prod.productCode})</span>
                      )}
                    </td>
                    <td className="dp-td text-right font-mono font-bold">
                      {item.quantitySets} sets
                    </td>
                    <td className="dp-td text-right font-mono text-slate-700">
                      {formatCurrencyINR(item.pricePerSet)}
                    </td>
                    <td className="dp-td text-right font-mono font-bold text-slate-900">
                      {formatCurrencyINR(item.totalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Summary */}
        <div className="dp-summary-section">
          <div className="dp-summary-box">
            <div className="dp-sum-row">
              <span>Invoice Subtotal:</span>
              <span className="font-mono font-semibold">{formatCurrencyINR(dispatch.totalAmount)}</span>
            </div>
            <div className="dp-sum-row">
              <span>Amount Received:</span>
              <span className="font-mono text-emerald-700 font-semibold">
                {formatCurrencyINR(dispatch.amountPaid)}
              </span>
            </div>
            <div className="dp-sum-row dp-sum-row--total">
              <span>Amount Balance:</span>
              <span className="font-mono text-rose-700 font-bold">
                {formatCurrencyINR(dispatch.amountOutstanding)}
              </span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {dispatch.notes && (
          <div className="dp-notes-box">
            <strong>Notes:</strong> {dispatch.notes}
          </div>
        )}

        {/* Signatures */}
        <div className="dp-sig-grid">
          <div className="dp-sig-col">
            <p className="dp-sig-label">Client Receiver's Signature & Stamp:</p>
            <div className="dp-sig-line" />
          </div>
          <div className="dp-sig-col dp-sig-col--right">
            <p className="dp-sig-label">Authorized Warehouse In-Charge:</p>
            <div className="dp-sig-line dp-sig-line--right" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .dp-wrapper {
          max-width: 54rem;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          padding-bottom: 2.5rem;
        }

        /* ── Top Bar ── */
        .dp-action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .dp-breadcrumb {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
        }

        :global(.dp-bc-link) {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: var(--clr-text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: color 140ms ease;
        }
        :global(.dp-bc-link:hover) {
          color: var(--clr-text-primary);
        }

        :global(.dp-bc-sep) {
          color: var(--clr-text-muted);
          opacity: 0.6;
        }

        .dp-bc-current {
          font-family: monospace;
          font-weight: 700;
          color: var(--clr-text-primary);
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 8px;
          border-radius: 6px;
        }

        .dp-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .dp-status-control {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
        }

        .dp-status-label {
          color: var(--clr-text-muted);
          font-weight: 500;
        }

        .dp-status-select {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-primary);
          border-radius: 8px;
          padding: 0.375rem 0.625rem;
          font-size: 0.8125rem;
          font-weight: 600;
          outline: none;
          cursor: pointer;
          transition: border-color 140ms ease;
        }
        .dp-status-select:focus {
          border-color: var(--clr-accent);
        }

        :global(.dp-print-btn) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.45rem 1rem;
          font-size: 0.8125rem;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
        }

        /* ── Challan Card (Paper simulation) ── */
        .dp-challan-card {
          background: #ffffff;
          color: #0f172a;
          border-radius: 16px;
          padding: 2.25rem;
          box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04);
          border: 1px solid #e2e8f0;
        }

        .dp-challan-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 2px solid #0f172a;
          padding-bottom: 1.25rem;
          margin-bottom: 1.5rem;
          gap: 1rem;
        }

        .dp-company-name {
          font-size: 1.375rem;
          font-weight: 900;
          letter-spacing: -0.02em;
          text-transform: uppercase;
          color: #0f172a;
        }

        .dp-company-sub {
          font-size: 0.8125rem;
          font-weight: 600;
          color: #475569;
          margin-top: 1px;
        }

        .dp-company-contact {
          font-size: 0.75rem;
          color: #64748b;
          margin-top: 2px;
        }

        .dp-gstin {
          font-size: 0.6875rem;
          font-family: monospace;
          color: #64748b;
          margin-top: 4px;
        }

        .dp-header-meta {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .dp-doc-title {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #64748b;
        }

        .dp-doc-num {
          font-size: 1.25rem;
          font-family: monospace;
          font-weight: 900;
          color: #0f172a;
          margin-top: 2px;
        }

        .dp-doc-date {
          font-size: 0.75rem;
          color: #475569;
          margin-top: 2px;
        }

        .dp-status-tag {
          display: inline-block;
          margin-top: 6px;
          font-size: 0.625rem;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .dp-status-tag--paid {
          background: #d1fae5;
          color: #065f46;
        }
        .dp-status-tag--partial {
          background: #fef3c7;
          color: #92400e;
        }
        .dp-status-tag--pending {
          background: #e0e7ff;
          color: #3730a3;
        }
        .dp-status-tag--overdue {
          background: #ffe4e6;
          color: #9f1239;
        }

        /* ── Info Grid ── */
        .dp-info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          padding: 1.125rem;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          margin-bottom: 1.5rem;
          font-size: 0.75rem;
        }

        .dp-col-label {
          display: block;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #64748b;
          margin-bottom: 0.35rem;
        }

        .dp-client-name {
          font-size: 0.875rem;
          font-weight: 800;
          color: #0f172a;
        }

        .dp-client-shop {
          font-size: 0.75rem;
          font-weight: 600;
          color: #334155;
          margin-top: 1px;
        }

        .dp-client-addr,
        .dp-client-phone {
          color: #475569;
          margin-top: 2px;
        }

        .dp-terms-col {
          text-align: right;
        }

        .dp-term-row {
          color: #334155;
          margin-top: 3px;
        }

        .dp-term-row--due {
          margin-top: 6px;
          padding-top: 4px;
          border-top: 1px dashed #cbd5e1;
        }

        /* ── Items Table ── */
        .dp-table-wrap {
          overflow-x: auto;
          margin-bottom: 1.5rem;
        }

        .dp-table {
          width: 100%;
          font-size: 0.75rem;
          border-collapse: collapse;
        }

        .dp-th {
          padding: 0.625rem 0.75rem;
          background: #f1f5f9;
          color: #334155;
          text-transform: uppercase;
          font-size: 0.6875rem;
          font-weight: 700;
          border-bottom: 2px solid #cbd5e1;
          text-align: left;
        }

        .dp-th--num {
          width: 40px;
        }

        .dp-tr {
          border-bottom: 1px solid #e2e8f0;
        }

        .dp-td {
          padding: 0.625rem 0.75rem;
          color: #0f172a;
          vertical-align: middle;
        }

        .dp-td--num {
          color: #64748b;
        }

        .dp-item-name {
          font-weight: 700;
          color: #0f172a;
        }

        .dp-item-code {
          font-size: 0.6875rem;
          color: #64748b;
          margin-left: 0.5rem;
        }

        /* ── Totals Summary ── */
        .dp-summary-section {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 1.75rem;
        }

        .dp-summary-box {
          width: 17rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          font-size: 0.75rem;
        }

        .dp-sum-row {
          display: flex;
          justify-content: space-between;
          color: #475569;
          padding: 2px 0;
        }

        .dp-sum-row--total {
          border-top: 2px solid #0f172a;
          padding-top: 0.5rem;
          margin-top: 0.25rem;
          font-size: 0.875rem;
          font-weight: 800;
          color: #0f172a;
        }

        /* ── Notes ── */
        .dp-notes-box {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 0.75rem;
          color: #475569;
          margin-bottom: 1.75rem;
        }

        /* ── Signatures ── */
        .dp-sig-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          padding-top: 1.75rem;
          border-top: 1px solid #e2e8f0;
          font-size: 0.75rem;
          color: #475569;
        }

        .dp-sig-col--right {
          text-align: right;
        }

        .dp-sig-label {
          font-weight: 600;
          margin-bottom: 2.25rem;
        }

        .dp-sig-line {
          border-bottom: 1px dashed #94a3b8;
          width: 12rem;
        }

        .dp-sig-line--right {
          margin-left: auto;
        }

        /* ── Print Overrides ── */
        @media print {
          .dp-wrapper {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .dp-challan-card {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            border-radius: 0 !important;
          }
        }

        @media (max-width: 640px) {
          .dp-challan-header {
            flex-direction: column;
            gap: 1rem;
          }
          .dp-header-meta {
            text-align: left;
            align-items: flex-start;
          }
          .dp-info-grid {
            grid-template-columns: 1fr;
          }
          .dp-terms-col {
            text-align: left;
          }
          .dp-sig-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .dp-sig-col--right {
            text-align: left;
          }
          .dp-sig-line--right {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
}
