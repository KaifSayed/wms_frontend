'use client';

import React from 'react';

interface StockBadgeProps {
  currentStock: number;
  lowThreshold?: number;
}

export default function StockBadge({ currentStock, lowThreshold = 10 }: StockBadgeProps) {
  if (currentStock <= 0) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
        Out of Stock (0 sets)
      </span>
    );
  }

  if (currentStock < lowThreshold) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Low Stock ({currentStock} sets)
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      In Stock ({currentStock} sets)
    </span>
  );
}
