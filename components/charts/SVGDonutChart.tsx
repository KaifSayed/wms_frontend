'use client';

import React, { useState } from 'react';
import { formatCurrencyINR } from '../../utils/formatters';

interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface SVGDonutChartProps {
  data: DonutSlice[];
  size?: number;
  centerText?: string;
  centerSub?: string;
  title?: string;
}

export default function SVGDonutChart({
  data,
  size = 200,
  centerText,
  centerSub,
  title,
}: SVGDonutChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  if (total === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-slate-500 text-sm">
        No breakdown data available
      </div>
    );
  }

  const radius = size / 2;
  const strokeWidth = 26;
  const innerRadius = radius - strokeWidth;
  const circumference = 2 * Math.PI * innerRadius;

  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col items-center">
      {title && (
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 self-start">
          {title}
        </h4>
      )}

      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          {data.map((slice, i) => {
            const percent = slice.value / total;
            const strokeDasharray = `${percent * circumference} ${circumference}`;
            const strokeDashoffset = -accumulatedPercent * circumference;
            accumulatedPercent += percent;

            const isHovered = hoveredIdx === i;

            return (
              <circle
                key={i}
                cx={radius}
                cy={radius}
                r={innerRadius}
                fill="transparent"
                stroke={slice.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-base font-bold text-white font-mono">
            {hoveredIdx !== null
              ? formatCurrencyINR(data[hoveredIdx].value)
              : centerText || formatCurrencyINR(total)}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">
            {hoveredIdx !== null ? data[hoveredIdx].label : centerSub || 'Total'}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-4 w-full text-xs">
        {data.map((slice, i) => (
          <div
            key={i}
            className={`flex items-center justify-between p-1 rounded transition-colors ${
              hoveredIdx === i ? 'bg-slate-800' : ''
            }`}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <div className="flex items-center gap-1.5 truncate">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
              <span className="text-slate-300 truncate">{slice.label}</span>
            </div>
            <span className="text-slate-400 font-mono text-[11px] ml-1 shrink-0">
              {Math.round((slice.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
