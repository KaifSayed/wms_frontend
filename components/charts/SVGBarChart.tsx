'use client';

import React, { useState } from 'react';
import { formatCurrencyINR } from '../../utils/formatters';

interface BarDataPoint {
  label: string;
  series1: number; // e.g. Sales
  series2: number; // e.g. Collected
}

interface SVGBarChartProps {
  data: BarDataPoint[];
  height?: number;
  series1Label?: string;
  series2Label?: string;
  series1Color?: string;
  series2Color?: string;
  title?: string;
}

export default function SVGBarChart({
  data,
  height = 220,
  series1Label = 'Dispatches',
  series2Label = 'Collections',
  series1Color = '#3b82f6',
  series2Color = '#10b981',
  title,
}: SVGBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-slate-500 text-sm">
        No bar chart data available
      </div>
    );
  }

  const padding = { top: 25, right: 25, bottom: 35, left: 55 };
  const width = 600;
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxVal = Math.max(...data.map((d) => Math.max(d.series1, d.series2)), 1000);
  const groupWidth = chartWidth / data.length;
  const barWidth = Math.min(groupWidth * 0.35, 24);

  return (
    <div className="w-full relative">
      <div className="flex items-center justify-between mb-3">
        {title ? (
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</h4>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: series1Color }} />
            <span className="text-slate-300">{series1Label}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: series2Color }} />
            <span className="text-slate-300">{series2Label}</span>
          </div>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height: 'auto', maxHeight: `${height}px` }}
      >
        {/* Horizontal grid lines */}
        {[0, 0.33, 0.66, 1].map((pct, idx) => {
          const y = padding.top + chartHeight * (1 - pct);
          const val = Math.round(maxVal * pct);
          return (
            <g key={idx}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#334155"
                strokeDasharray="3 3"
                strokeWidth="1"
                opacity="0.4"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-500 font-mono"
                fontSize="10"
              >
                ₹{val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const groupCenterX = padding.left + i * groupWidth + groupWidth / 2;
          const h1 = (d.series1 / maxVal) * chartHeight;
          const h2 = (d.series2 / maxVal) * chartHeight;
          const y1 = padding.top + chartHeight - h1;
          const y2 = padding.top + chartHeight - h2;
          const isHovered = hoveredIdx === i;

          return (
            <g
              key={i}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Bar 1 */}
              <rect
                x={groupCenterX - barWidth - 2}
                y={y1}
                width={barWidth}
                height={Math.max(h1, 2)}
                rx="3"
                fill={series1Color}
                opacity={isHovered ? 1 : 0.85}
                className="transition-all duration-200"
              />
              {/* Bar 2 */}
              <rect
                x={groupCenterX + 2}
                y={y2}
                width={barWidth}
                height={Math.max(h2, 2)}
                rx="3"
                fill={series2Color}
                opacity={isHovered ? 1 : 0.85}
                className="transition-all duration-200"
              />

              {/* X Axis Label */}
              <text
                x={groupCenterX}
                y={height - padding.bottom + 18}
                textAnchor="middle"
                className={`font-mono text-[10px] ${
                  isHovered ? 'fill-white font-bold' : 'fill-slate-500'
                }`}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {hoveredIdx !== null && (
        <div className="mt-2 text-center text-xs font-mono text-slate-300 bg-slate-900/80 py-1 px-3 rounded border border-slate-700/60 inline-block mx-auto">
          {data[hoveredIdx].label}:{' '}
          <span className="text-blue-400 font-semibold">{series1Label}: {formatCurrencyINR(data[hoveredIdx].series1)}</span> |{' '}
          <span className="text-emerald-400 font-semibold">{series2Label}: {formatCurrencyINR(data[hoveredIdx].series2)}</span>
        </div>
      )}
    </div>
  );
}
