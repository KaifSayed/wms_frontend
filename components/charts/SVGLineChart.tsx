'use client';

import React, { useState } from 'react';
import { formatCurrencyINR } from '../../utils/formatters';

interface DataPoint {
  label: string;
  value: number;
}

interface SVGLineChartProps {
  data: DataPoint[];
  height?: number;
  lineColor?: string;
  fillColor?: string;
  title?: string;
}

export default function SVGLineChart({
  data,
  height = 220,
  lineColor = '#6366f1',
  fillColor = 'rgba(99, 102, 241, 0.15)',
  title,
}: SVGLineChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-slate-500 text-sm">
        No sales trend data available
      </div>
    );
  }

  const padding = { top: 25, right: 30, bottom: 35, left: 55 };
  const width = 600; // viewBox width for scalable SVG
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...data.map((d) => d.value), 1000);
  const minValue = 0;

  const getX = (index: number) => padding.left + (index / (data.length - 1 || 1)) * chartWidth;
  const getY = (value: number) =>
    padding.top + chartHeight - ((value - minValue) / (maxValue - minValue || 1)) * chartHeight;

  // Build path
  const points = data.map((d, i) => `${getX(i)},${getY(d.value)}`);
  const pathD = `M ${points.join(' L ')}`;
  const areaD = `M ${getX(0)},${padding.top + chartHeight} L ${points.join(' L ')} L ${getX(
    data.length - 1
  )},${padding.top + chartHeight} Z`;

  return (
    <div className="w-full relative">
      {title && (
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</h4>
          {hoveredIndex !== null && (
            <span className="text-xs font-mono font-medium text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
              {data[hoveredIndex].label}: {formatCurrencyINR(data[hoveredIndex].value)}
            </span>
          )}
        </div>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full overflow-visible"
        style={{ height: 'auto', maxHeight: `${height}px` }}
      >
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
          const y = padding.top + chartHeight * (1 - pct);
          const val = Math.round(minValue + (maxValue - minValue) * pct);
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

        {/* Gradient fill area */}
        <path d={areaD} fill="url(#lineGrad)" />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke={lineColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points & Interactive Tooltips */}
        {data.map((d, i) => {
          const cx = getX(i);
          const cy = getY(d.value);
          const isHovered = hoveredIndex === i;

          return (
            <g key={i} className="cursor-pointer">
              {/* Invisible large target for easier hovering */}
              <circle
                cx={cx}
                cy={cy}
                r="16"
                fill="transparent"
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              {/* Visible dot */}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? '6' : '3.5'}
                fill={isHovered ? '#ffffff' : lineColor}
                stroke="#0f172a"
                strokeWidth="2"
                className="transition-all duration-150"
              />
              {/* X-axis label */}
              <text
                x={cx}
                y={height - padding.bottom + 18}
                textAnchor="middle"
                className={`font-mono transition-colors text-[10px] ${
                  isHovered ? 'fill-indigo-300 font-bold' : 'fill-slate-500'
                }`}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
