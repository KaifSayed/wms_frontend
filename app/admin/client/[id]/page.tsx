'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetClient } from '../../../../hooks/useClients';
import { useGetDispatches, Dispatch } from '../../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';
import {
  ArrowLeft,
  User,
  Store,
  Phone,
  MapPin,
  CreditCard,
  TrendingUp,
  Receipt,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Package,
} from 'lucide-react';

export default function ClientDetailPage() {
  const router = useRouter();
  const params = useParams();
  const clientId = typeof params?.id === 'string' ? params.id : Array.isArray(params?.id) ? params.id[0] : '';

  const { data: client, isLoading: isClientLoading } = useGetClient(clientId);
  const { data: dispatches = [], isLoading: isDispatchesLoading } = useGetDispatches();

  // Filter dispatches for this specific client
  const clientDispatches = useMemo(() => {
    if (!clientId) return [];
    return dispatches
      .filter((d: Dispatch) => {
        const cId = typeof d.client === 'object' && d.client ? d.client._id : d.client;
        return cId === clientId;
      })
      .sort((a, b) => new Date(b.dispatchDate || b.createdAt).getTime() - new Date(a.dispatchDate || a.createdAt).getTime());
  }, [dispatches, clientId]);

  const totalPurchased = client?.totalPurchased ?? 0;
  const currentOutstanding = client?.currentOutstanding ?? 0;
  const creditLimit = client?.creditLimit ?? 0;
  const totalPaid = client?.totalPaid ?? Math.max(0, totalPurchased - currentOutstanding);
  const availableCredit = Math.max(0, creditLimit - currentOutstanding);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Paid':
        return <span className="ledger-badge ledger-badge--paid"><CheckCircle2 size={12} /> Paid</span>;
      case 'Partial':
        return <span className="ledger-badge ledger-badge--partial"><Clock size={12} /> Partial</span>;
      case 'Overdue':
        return <span className="ledger-badge ledger-badge--overdue"><AlertTriangle size={12} /> Overdue</span>;
      default:
        return <span className="ledger-badge ledger-badge--pending"><Clock size={12} /> Pending</span>;
    }
  };

  return (
    <div className="client-ledger-container">
      {/* ── Top Bar with Back Navigation ── */}
      <div className="ledger-top-bar">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-back-link"
          id="btn-ledger-back"
        >
          <ArrowLeft size={16} />
          <span>Back to Clients</span>
        </button>

        <div className="ledger-id-pill">
          Client Code: <strong>{client?.clientCode || clientId.slice(-6).toUpperCase()}</strong>
        </div>
      </div>

      {isClientLoading ? (
        <div className="ledger-loading-card">
          <div className="ledger-spinner" />
          <p>Loading client profile & ledger...</p>
        </div>
      ) : !client ? (
        <div className="ledger-error-card">
          <AlertTriangle size={24} color="var(--clr-danger)" />
          <h3>Client Not Found</h3>
          <p>The requested client profile could not be located.</p>
          <button className="btn btn-primary" onClick={() => router.push('/admin/client')}>
            Return to Client List
          </button>
        </div>
      ) : (
        <>
          {/* ── Client Header Card ── */}
          <div className="client-profile-header-card">
            <div className="client-header-avatar">
              <User size={30} />
            </div>

            <div className="client-header-info">
              <div className="client-name-row">
                <h1 className="client-profile-title">{client.name}</h1>
                {client.shopName && (
                  <span className="client-shop-tag">
                    <Store size={13} /> {client.shopName}
                  </span>
                )}
                <span className={`credit-score-badge score-${(client.creditScore || 'Good').toLowerCase()}`}>
                  Score: {client.creditScore || 'Good'}
                </span>
              </div>

              <div className="client-meta-row">
                {client.phone && (
                  <span className="client-meta-item">
                    <Phone size={13} /> +91 {client.phone}
                  </span>
                )}
                {(client.city || client.address) && (
                  <span className="client-meta-item">
                    <MapPin size={13} /> {[client.address, client.city].filter(Boolean).join(', ')}
                  </span>
                )}
                <span className="client-meta-item">
                  <CreditCard size={13} /> Term: {client.creditPeriod || 30} Days
                </span>
              </div>
            </div>
          </div>

          {/* ── Financial KPI Stat Cards ── */}
          <div className="ledger-kpi-grid">
            <div className="ledger-kpi-card">
              <div className="ledger-kpi-icon icon-purchased">
                <TrendingUp size={18} />
              </div>
              <div className="ledger-kpi-details">
                <span className="ledger-kpi-label">Total Purchased</span>
                <strong className="ledger-kpi-val">{formatCurrencyINR(totalPurchased)}</strong>
              </div>
            </div>

            <div className="ledger-kpi-card">
              <div className="ledger-kpi-icon icon-paid">
                <CheckCircle2 size={18} />
              </div>
              <div className="ledger-kpi-details">
                <span className="ledger-kpi-label">Total Paid</span>
                <strong className="ledger-kpi-val">{formatCurrencyINR(totalPaid)}</strong>
              </div>
            </div>

            <div className="ledger-kpi-card">
              <div className="ledger-kpi-icon icon-outstanding">
                <Clock size={18} />
              </div>
              <div className="ledger-kpi-details">
                <span className="ledger-kpi-label">Current Outstanding</span>
                <strong className={`ledger-kpi-val ${currentOutstanding > 0 ? 'text-outstanding' : ''}`}>
                  {formatCurrencyINR(currentOutstanding)}
                </strong>
              </div>
            </div>

            <div className="ledger-kpi-card">
              <div className="ledger-kpi-icon icon-credit">
                <CreditCard size={18} />
              </div>
              <div className="ledger-kpi-details">
                <span className="ledger-kpi-label">Credit Limit / Avail</span>
                <strong className="ledger-kpi-val">
                  {formatCurrencyINR(creditLimit)}
                </strong>
                <span className="ledger-kpi-sub">
                  Avail: {formatCurrencyINR(availableCredit)}
                </span>
              </div>
            </div>
          </div>

          {/* ── Dispatches & Ledger History Table ── */}
          <div className="ledger-table-card">
            <div className="ledger-table-header">
              <div className="ledger-table-header-left">
                <Receipt size={18} className="text-accent" />
                <h2 className="ledger-table-title">Transaction & Dispatch History</h2>
                <span className="ledger-count-pill">{clientDispatches.length} Orders</span>
              </div>
            </div>

            {isDispatchesLoading ? (
              <div className="ledger-table-loading">
                <div className="ledger-spinner" />
                <p>Loading transactions...</p>
              </div>
            ) : clientDispatches.length === 0 ? (
              <div className="ledger-table-empty">
                <Package size={36} color="var(--clr-text-muted)" />
                <p>No dispatch transactions recorded for this client yet.</p>
              </div>
            ) : (
              <div className="ledger-table-wrap">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Dispatch #</th>
                      <th>Date</th>
                      <th>Items / Designs</th>
                      <th style={{ textAlign: 'right' }}>Sets</th>
                      <th style={{ textAlign: 'right' }}>Total (₹)</th>
                      <th style={{ textAlign: 'right' }}>Paid (₹)</th>
                      <th style={{ textAlign: 'right' }}>Due (₹)</th>
                      <th>Payment Mode</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientDispatches.map((d: Dispatch) => {
                      const totalSets = (d.items || []).reduce((sum, item) => sum + (item.quantitySets || 0), 0);
                      const dueAmount = Math.max(0, (d.totalAmount || 0) - (d.amountPaid || 0));

                      return (
                        <tr key={d._id}>
                          <td>
                            <strong className="dispatch-num-text">{d.dispatchNumber}</strong>
                          </td>
                          <td className="ledger-date-cell">
                            {formatDate(d.dispatchDate || d.createdAt)}
                          </td>
                          <td className="ledger-items-cell">
                            {d.items && d.items.length > 0 ? (
                              <div className="ledger-items-preview">
                                {d.items.map((i, idx) => (
                                  <span key={idx} className="ledger-item-tag">
                                    {typeof i.product === 'object' && i.product?.name
                                      ? i.product.name
                                      : 'Item'}{' '}
                                    ({i.quantitySets}s)
                                  </span>
                                ))}
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 600 }}>
                            {totalSets}
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 700 }}>
                            {formatCurrencyINR(d.totalAmount || 0)}
                          </td>
                          <td style={{ textAlign: 'right', color: 'var(--clr-success)', fontWeight: 600 }}>
                            {formatCurrencyINR(d.amountPaid || 0)}
                          </td>
                          <td style={{ textAlign: 'right', color: dueAmount > 0 ? 'var(--clr-danger)' : 'var(--clr-text-secondary)', fontWeight: 600 }}>
                            {formatCurrencyINR(dueAmount)}
                          </td>
                          <td>
                            <span className="payment-type-badge">
                              {d.paymentType || 'Cash'}
                            </span>
                          </td>
                          <td>
                            {getStatusBadge(d.status)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .client-ledger-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding: 1.5rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .ledger-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--clr-border);
        }

        .btn-back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
          color: var(--clr-text-secondary);
          font-weight: 600;
          font-size: 0.875rem;
          padding: 0.4rem 0.6rem;
          border-radius: var(--radius-sm);
          transition: all 0.2s ease;
        }

        .btn-back-link:hover {
          color: var(--clr-accent);
          background: rgba(99, 102, 241, 0.08);
        }

        .ledger-id-pill {
          font-size: 0.75rem;
          padding: 0.3rem 0.75rem;
          border-radius: 99px;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
        }

        /* Profile Header */
        .client-profile-header-card {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          background: var(--clr-bg-surface);
          border: 1px solid var(--clr-border);
          border-radius: var(--radius-lg);
          padding: 1.5rem 1.75rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .client-header-avatar {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.2));
          color: var(--clr-accent);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .client-header-info {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .client-name-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .client-profile-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          margin: 0;
          letter-spacing: -0.02em;
        }

        .client-shop-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--clr-accent);
          background: rgba(99, 102, 241, 0.1);
          padding: 0.2rem 0.6rem;
          border-radius: 6px;
        }

        .credit-score-badge {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          padding: 0.2rem 0.6rem;
          border-radius: 99px;
        }

        .score-excellent {
          background: rgba(22, 163, 74, 0.15);
          color: #16a34a;
        }

        .score-good {
          background: rgba(37, 99, 235, 0.15);
          color: #2563eb;
        }

        .score-fair {
          background: rgba(245, 158, 11, 0.15);
          color: #f59e0b;
        }

        .score-poor, .score-blocked {
          background: rgba(220, 38, 38, 0.15);
          color: #dc2626;
        }

        .client-meta-row {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          flex-wrap: wrap;
          font-size: 0.8125rem;
          color: var(--clr-text-secondary);
        }

        .client-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }

        /* KPI Cards Grid */
        .ledger-kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
        }

        .ledger-kpi-card {
          background: var(--clr-bg-surface);
          border: 1px solid var(--clr-border);
          border-radius: var(--radius-md);
          padding: 1.15rem 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }

        .ledger-kpi-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .icon-purchased {
          background: rgba(37, 99, 235, 0.12);
          color: #2563eb;
        }

        .icon-paid {
          background: rgba(22, 163, 74, 0.12);
          color: #16a34a;
        }

        .icon-outstanding {
          background: rgba(245, 158, 11, 0.12);
          color: #d97706;
        }

        .icon-credit {
          background: rgba(139, 92, 246, 0.12);
          color: #8b5cf6;
        }

        .ledger-kpi-details {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }

        .ledger-kpi-label {
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--clr-text-muted);
        }

        .ledger-kpi-val {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--clr-text-primary);
        }

        .text-outstanding {
          color: #d97706;
        }

        .ledger-kpi-sub {
          font-size: 0.6875rem;
          color: var(--clr-text-muted);
          font-weight: 500;
        }

        /* Table Card */
        .ledger-table-card {
          background: var(--clr-bg-surface);
          border: 1px solid var(--clr-border);
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }

        .ledger-table-header {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--clr-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .ledger-table-header-left {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }

        .ledger-table-title {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--clr-text-primary);
          margin: 0;
        }

        .ledger-count-pill {
          font-size: 0.6875rem;
          font-weight: 600;
          padding: 0.15rem 0.55rem;
          border-radius: 99px;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
        }

        .ledger-table-wrap {
          overflow-x: auto;
        }

        .ledger-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.8125rem;
          text-align: left;
        }

        .ledger-table th {
          background: var(--clr-bg-elevated);
          padding: 0.75rem 1rem;
          font-weight: 600;
          color: var(--clr-text-secondary);
          border-bottom: 1px solid var(--clr-border);
          white-space: nowrap;
        }

        .ledger-table td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid var(--clr-border);
          color: var(--clr-text-primary);
          vertical-align: middle;
        }

        .ledger-table tr:hover td {
          background: rgba(99, 102, 241, 0.02);
        }

        .dispatch-num-text {
          color: var(--clr-accent);
          font-family: monospace;
          font-size: 0.85rem;
        }

        .ledger-date-cell {
          white-space: nowrap;
          color: var(--clr-text-secondary);
        }

        .ledger-items-preview {
          display: flex;
          flex-wrap: wrap;
          gap: 0.3rem;
          max-width: 320px;
        }

        .ledger-item-tag {
          font-size: 0.6875rem;
          background: var(--clr-bg-elevated);
          padding: 0.15rem 0.45rem;
          border-radius: 4px;
          border: 1px solid var(--clr-border);
          color: var(--clr-text-secondary);
        }

        .payment-type-badge {
          display: inline-block;
          font-size: 0.6875rem;
          font-weight: 600;
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
          background: var(--clr-bg-elevated);
          color: var(--clr-text-secondary);
          border: 1px solid var(--clr-border);
        }

        .ledger-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.6875rem;
          font-weight: 700;
          padding: 0.2rem 0.55rem;
          border-radius: 99px;
        }

        .ledger-badge--paid {
          background: rgba(22, 163, 74, 0.12);
          color: #16a34a;
        }

        .ledger-badge--partial {
          background: rgba(37, 99, 235, 0.12);
          color: #2563eb;
        }

        .ledger-badge--pending {
          background: rgba(245, 158, 11, 0.12);
          color: #d97706;
        }

        .ledger-badge--overdue {
          background: rgba(220, 38, 38, 0.12);
          color: #dc2626;
        }

        .ledger-loading-card, .ledger-error-card, .ledger-table-empty, .ledger-table-loading {
          padding: 3rem 1.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          color: var(--clr-text-muted);
        }

        .ledger-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(99, 102, 241, 0.2);
          border-top-color: var(--clr-accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .client-profile-header-card {
            flex-direction: column;
            align-items: flex-start;
          }
          .ledger-kpi-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
