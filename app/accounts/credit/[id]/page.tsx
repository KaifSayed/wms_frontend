'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useGetCreditRecord, useComputeEligibility } from '../../../../hooks/useCredit';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';
import EligibilityScoreDisplay from '../../../../components/credit/EligibilityScoreDisplay';

export default function CreditDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const { data: record, isLoading } = useGetCreditRecord(id);
  const { data: eligibility } = useComputeEligibility(record?.entityRef || '');

  if (isLoading) {
    return <div className="py-20 text-center text-slate-500">Loading credit record...</div>;
  }

  if (!record) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-white">Record Not Found</h2>
        <Link href="/accounts/credit" className="text-xs text-indigo-400 mt-2 inline-block">
          ← Back to Credit Records
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/accounts/credit" className="hover:text-white">
          Credit Records
        </Link>
        <span>/</span>
        <span className="font-mono text-white">{record.creditCode}</span>
      </div>

      {/* Record Overview */}
      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950 px-2.5 py-0.5 rounded border border-amber-800">
                {record.creditCode}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {record.creditType}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">{record.entityName}</h1>
            <p className="text-xs text-slate-400 mt-1">Entity Category: {record.entity}</p>
          </div>

          <div className="text-right">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                record.status === 'Active'
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  : record.status === 'Overdue'
                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}
            >
              Status: {record.status}
            </span>
            {record.dueDate && (
              <span className="text-[11px] text-slate-400 block mt-2 font-mono">
                Due: {formatDate(record.dueDate)}
              </span>
            )}
          </div>
        </div>

        {/* Financials Strip */}
        <div className="grid grid-cols-3 gap-4 py-6 border-b border-slate-800">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase block">Approved Ceiling</span>
            <span className="text-xl font-bold font-mono text-white">
              {formatCurrencyINR(record.amountOrValueApproved)}
            </span>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase block">Total Settled / Repaid</span>
            <span className="text-xl font-bold font-mono text-emerald-400">
              {formatCurrencyINR(record.amountRepaid)}
            </span>
          </div>
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase block">Active Balance Exposure</span>
            <span className="text-xl font-bold font-mono text-amber-400">
              {formatCurrencyINR(record.balance)}
            </span>
          </div>
        </div>

        {record.notes && (
          <div className="pt-4 text-xs text-slate-400">
            <strong>Notes:</strong> {record.notes}
          </div>
        )}
      </div>

      {/* Credit Eligibility Engine Evaluation */}
      {eligibility && (
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
            Algorithmic Credit Evaluation
          </h3>
          <EligibilityScoreDisplay eligibility={eligibility} />
        </div>
      )}
    </div>
  );
}
