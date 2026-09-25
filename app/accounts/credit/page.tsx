'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useGetCreditRecords, useComputeEligibility } from '../../../hooks/useCredit';
import { useGetClients } from '../../../hooks/useClients';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';
import EligibilityScoreDisplay from '../../../components/credit/EligibilityScoreDisplay';

const STATUS_BADGE: Record<string, string> = {
  Active:    'badge-info',
  Closed:    'badge-success',
  Overdue:   'badge-danger',
  Defaulted: 'badge-danger',
};

export default function CreditRecordsPage() {
  const [selectedEntityId,    setSelectedEntityId]    = useState('');
  const [isCalculatorOpen,    setIsCalculatorOpen]    = useState(false);

  const { data: records  = [], isLoading } = useGetCreditRecords();
  const { data: clients  = [] }            = useGetClients();

  const activeClientId = selectedEntityId || (clients[0]?._id || '');
  const { data: eligibilityData, isLoading: isEligLoading } = useComputeEligibility(
    isCalculatorOpen ? activeClientId : ''
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* ── HEADER ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em', color: 'var(--clr-text-primary)', marginBottom: '4px' }}>
            Credit &amp; Financing Records
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--clr-text-secondary)' }}>
            4-component credit scoring, goods credit approvals, and exposure tracking.
          </p>
        </div>
        <button id="btn-check-eligibility" className="btn btn-primary" onClick={() => setIsCalculatorOpen(true)}>
          📊 Check Credit Eligibility
        </button>
      </div>

      {/* ── CREDIT TABLE ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--clr-bg-elevated)', borderBottom: '1px solid var(--clr-border)' }}>
                {['Credit Code', 'Entity / Consignee', 'Type', 'Approved', 'Repaid', 'Balance', 'Status', 'Actions'].map((h, i) => (
                  <th key={h} style={{
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: '0.6875rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: 'var(--clr-text-secondary)',
                    textAlign: [3, 4, 5, 7].includes(i) ? 'right' : i === 6 ? 'center' : 'left',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                    Loading credit records...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                    No credit records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r._id} style={{ borderBottom: '1px solid var(--clr-border)' }} className="table-row-hover">
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-warning)' }}>
                      {r.creditCode}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--clr-text-primary)', display: 'block' }}>{r.entityName}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--clr-text-muted)', textTransform: 'uppercase' }}>{r.entity}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--clr-text-secondary)' }}>{r.creditType}</td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-text-primary)' }}>
                      {formatCurrencyINR(r.amountOrValueApproved)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-success)' }}>
                      {formatCurrencyINR(r.amountRepaid)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: 'var(--clr-warning)' }}>
                      {formatCurrencyINR(r.balance)}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>
                      <span className={`badge ${STATUS_BADGE[r.status] || 'badge-neutral'}`}>{r.status}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <Link href={`/accounts/credit/${r._id}`} className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '0.25rem 0.625rem' }}>
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── ELIGIBILITY CALCULATOR MODAL ── */}
      {isCalculatorOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '680px', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '1rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--clr-border)' }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--clr-text-primary)' }}>
                  Credit Eligibility Engine
                </h2>
                <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-secondary)', marginTop: '2px' }}>
                  4-Component Scoring: History (40%) + Dues (30%) + Tenure (15%) + Penalty (15%)
                </p>
              </div>
              <button className="btn btn-ghost" style={{ padding: '0.375rem 0.5rem' }} onClick={() => setIsCalculatorOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Select Consignee / Client</label>
                <select
                  id="eligibility-client"
                  className="input"
                  value={activeClientId}
                  onChange={(e) => setSelectedEntityId(e.target.value)}
                >
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} ({c.shopName || c.city}) — Outstanding: {formatCurrencyINR(c.currentOutstanding)}
                    </option>
                  ))}
                </select>
              </div>

              {isEligLoading ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)', fontSize: '0.875rem' }}>
                  Computing 4-component eligibility metrics...
                </div>
              ) : eligibilityData ? (
                <EligibilityScoreDisplay eligibility={eligibilityData} />
              ) : null}

              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '0.75rem', borderTop: '1px solid var(--clr-border)' }}>
                <button className="btn btn-ghost" onClick={() => setIsCalculatorOpen(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
