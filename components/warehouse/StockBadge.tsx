'use client';

import React from 'react';

interface StockBadgeProps {
  currentStock: number;
  lowThreshold?: number;
}

export default function StockBadge({ currentStock, lowThreshold = 10 }: StockBadgeProps) {
  if (currentStock <= 0) {
    return (
      <span className="sb-badge sb-badge--out">
        <span className="sb-dot sb-dot--pulse" />
        Out of Stock (0 sets)
        <style jsx>{styles}</style>
      </span>
    );
  }

  if (currentStock < lowThreshold) {
    return (
      <span className="sb-badge sb-badge--low">
        <span className="sb-dot" />
        Low Stock ({currentStock} sets)
        <style jsx>{styles}</style>
      </span>
    );
  }

  return (
    <span className="sb-badge sb-badge--ok">
      <span className="sb-dot" />
      In Stock ({currentStock} sets)
      <style jsx>{styles}</style>
    </span>
  );
}

const styles = `
  .sb-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.2rem 0.625rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    line-height: 1;
    border: 1px solid transparent;
    transition: all 150ms ease;
  }

  .sb-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .sb-dot--pulse {
    animation: sbPulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  @keyframes sbPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }

  /* Out of Stock */
  .sb-badge--out {
    background: rgba(220, 38, 38, 0.1);
    color: #b91c1c;
    border-color: rgba(220, 38, 38, 0.25);
  }
  .sb-badge--out .sb-dot {
    background: #dc2626;
  }
  :global(.dark) .sb-badge--out {
    background: rgba(239, 68, 68, 0.18);
    color: #fca5a5;
    border-color: rgba(239, 68, 68, 0.35);
  }
  :global(.dark) .sb-badge--out .sb-dot {
    background: #ef4444;
  }

  /* Low Stock */
  .sb-badge--low {
    background: rgba(245, 158, 11, 0.12);
    color: #b45309;
    border-color: rgba(245, 158, 11, 0.28);
  }
  .sb-badge--low .sb-dot {
    background: #f59e0b;
  }
  :global(.dark) .sb-badge--low {
    background: rgba(245, 158, 11, 0.18);
    color: #fde68a;
    border-color: rgba(245, 158, 11, 0.35);
  }
  :global(.dark) .sb-badge--low .sb-dot {
    background: #f59e0b;
  }

  /* In Stock */
  .sb-badge--ok {
    background: rgba(22, 163, 74, 0.1);
    color: #15803d;
    border-color: rgba(22, 163, 74, 0.25);
  }
  .sb-badge--ok .sb-dot {
    background: #16a34a;
  }
  :global(.dark) .sb-badge--ok {
    background: rgba(34, 197, 94, 0.18);
    color: #86efac;
    border-color: rgba(34, 197, 94, 0.35);
  }
  :global(.dark) .sb-badge--ok .sb-dot {
    background: #22c55e;
  }
`;
