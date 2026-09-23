'use client';

import React from 'react';

interface CreditScoreGaugeProps {
  score?: number | string; // Numeric 0-100 or Band String
  band?: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Blocked';
  size?: number;
  showDetails?: boolean;
}

const BAND_MAP = {
  Excellent: { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', range: '80–100', defaultScore: 90 },
  Good: { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', range: '65–79', defaultScore: 72 },
  Fair: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', range: '50–64', defaultScore: 58 },
  Poor: { color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)', range: '30–49', defaultScore: 38 },
  Blocked: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', range: '< 30', defaultScore: 15 },
};

export default function CreditScoreGauge({
  score,
  band = 'Good',
  size = 140,
  showDetails = true,
}: CreditScoreGaugeProps) {
  // Determine numeric score and active band
  let numericScore = typeof score === 'number' ? score : undefined;
  let activeBand = band;

  if (typeof score === 'string' && (score in BAND_MAP)) {
    activeBand = score as keyof typeof BAND_MAP;
    numericScore = BAND_MAP[activeBand].defaultScore;
  } else if (numericScore !== undefined) {
    if (numericScore >= 80) activeBand = 'Excellent';
    else if (numericScore >= 65) activeBand = 'Good';
    else if (numericScore >= 50) activeBand = 'Fair';
    else if (numericScore >= 30) activeBand = 'Poor';
    else activeBand = 'Blocked';
  } else {
    numericScore = BAND_MAP[activeBand]?.defaultScore || 70;
  }

  const bandInfo = BAND_MAP[activeBand] || BAND_MAP.Good;

  // Arc calculation for half gauge (180 deg)
  const radius = (size - 24) / 2;
  const strokeWidth = 14;
  const arcLength = Math.PI * radius;
  const strokeDashoffset = arcLength * (1 - Math.min(Math.max(numericScore, 0), 100) / 100);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size * 0.65 }}>
        <svg
          width={size}
          height={size * 0.65}
          viewBox={`0 0 ${size} ${size * 0.65}`}
          className="overflow-visible"
        >
          {/* Background track */}
          <path
            d={`M 12,${size * 0.6} A ${radius},${radius} 0 0,1 ${size - 12},${size * 0.6}`}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active colored arc */}
          <path
            d={`M 12,${size * 0.6} A ${radius},${radius} 0 0,1 ${size - 12},${size * 0.6}`}
            fill="none"
            stroke={bandInfo.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center score readout */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-end pb-1 pointer-events-none"
          style={{ bottom: 0 }}
        >
          <span className="text-2xl font-black font-mono tracking-tight" style={{ color: bandInfo.color }}>
            {numericScore}
          </span>
          <span
            className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{ backgroundColor: bandInfo.bg, color: bandInfo.color }}
          >
            {activeBand}
          </span>
        </div>
      </div>

      {showDetails && (
        <span className="text-[11px] text-slate-400 mt-1 font-mono">
          Score Range: {bandInfo.range}
        </span>
      )}
    </div>
  );
}
