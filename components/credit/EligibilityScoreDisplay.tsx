'use client';

import React from 'react';
import CreditScoreGauge from '../clients/CreditScoreGauge';
import { formatCurrencyINR } from '../../utils/formatters';

interface EligibilityData {
  score: number;
  band: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Blocked';
  recommendation: string;
  maxRecommendedCredit: number;
  components: {
    paymentHistory: number; // max 40
    outstandingRatio: number; // max 30
    tenure: number; // max 15
    overdueCount: number; // max 15
  };
}

export default function EligibilityScoreDisplay({ eligibility }: { eligibility: EligibilityData }) {
  if (!eligibility) return null;

  const { score, band, recommendation, maxRecommendedCredit, components } = eligibility;

  const componentMetrics = [
    {
      label: 'Payment History',
      weight: '40 pts max',
      value: components?.paymentHistory ?? 0,
      max: 40,
      color: '#3b82f6',
      sub: 'Track record of settling previous invoices',
    },
    {
      label: 'Outstanding Ratio',
      weight: '30 pts max',
      value: components?.outstandingRatio ?? 0,
      max: 30,
      color: '#8b5cf6',
      sub: 'Current dues relative to assigned credit limit',
    },
    {
      label: 'Client Tenure',
      weight: '15 pts max',
      value: components?.tenure ?? 0,
      max: 15,
      color: '#10b981',
      sub: 'Longevity and order consistency',
    },
    {
      label: 'Overdue Penalty',
      weight: '15 pts max',
      value: components?.overdueCount ?? 0,
      max: 15,
      color: '#f59e0b',
      sub: 'Deductions for unresolved delayed payments',
    },
  ];

  return (
    <div className="bg-slate-900/80 rounded-xl p-6 border border-slate-800 backdrop-blur-md">
      <div className="flex flex-col md:flex-row items-center gap-6 pb-6 border-b border-slate-800">
        <CreditScoreGauge score={score} band={band} size={150} />

        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h3 className="text-lg font-bold text-white">Credit Eligibility Assessment</h3>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Score: {score}/100
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{recommendation}</p>
          <div className="inline-flex items-center gap-2 pt-1 text-xs">
            <span className="text-slate-400">Recommended Credit Ceiling:</span>
            <span className="font-bold text-emerald-400 font-mono text-sm">
              {formatCurrencyINR(maxRecommendedCredit)}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Component breakdown bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {componentMetrics.map((item, idx) => {
          const pct = Math.min(Math.round((item.value / item.max) * 100), 100);
          return (
            <div key={idx} className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200">{item.label}</span>
                <span className="font-mono text-slate-400">
                  <strong className="text-white">{item.value}</strong> / {item.max} ({item.weight})
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mb-1.5">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
              <p className="text-[11px] text-slate-400">{item.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
