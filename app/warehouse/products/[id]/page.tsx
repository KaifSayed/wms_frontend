'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, Loader2, FileQuestion, Layers, CheckCircle2 } from 'lucide-react';
import { useGetProduct } from '../../../../hooks/useProducts';
import { useGetStock } from '../../../../hooks/useWarehouseStock';
import StockBadge from '../../../../components/warehouse/StockBadge';
import { formatCurrencyINR } from '../../../../utils/formatters';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const { data: product, isLoading } = useGetProduct(id);
  const { data: stockItems = [] } = useGetStock();

  const stockItem = stockItems.find((s) => {
    const prodId = typeof s.product === 'object' ? s.product._id : s.product;
    return prodId === id;
  });

  if (isLoading) {
    return (
      <div className="pd-state-container">
        <Loader2 size={28} className="pd-spinner" />
        <p className="pd-state-text">Loading product details...</p>
        <style jsx>{`
          .pd-state-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 380px;
            gap: 0.75rem;
          }
          .pd-spinner {
            animation: pdSpin 1s linear infinite;
            color: var(--clr-accent);
          }
          @keyframes pdSpin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .pd-state-text {
            font-size: 0.875rem;
            color: var(--clr-text-muted);
          }
        `}</style>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pd-state-container">
        <FileQuestion size={40} className="pd-notfound-icon" />
        <h2 className="pd-notfound-title">Product Not Found</h2>
        <p className="pd-state-text">The requested product could not be located in the warehouse catalogue.</p>
        <Link href="/warehouse/products" className="btn btn-primary pd-back-btn">
          <ArrowLeft size={14} />
          Back to Catalogue
        </Link>
        <style jsx>{`
          .pd-state-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 380px;
            gap: 0.75rem;
            text-align: center;
          }
          .pd-notfound-icon {
            color: var(--clr-text-muted);
            opacity: 0.6;
          }
          .pd-notfound-title {
            font-size: 1.25rem;
            font-weight: 700;
            color: var(--clr-text-primary);
          }
          .pd-state-text {
            font-size: 0.875rem;
            color: var(--clr-text-muted);
            max-width: 320px;
          }
          .pd-back-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            margin-top: 0.5rem;
            padding: 0.5rem 1.125rem;
            font-size: 0.8125rem;
            text-decoration: none;
          }
        `}</style>
      </div>
    );
  }

  const currentStock = stockItem?.currentStock ?? 0;
  const valuation = currentStock * product.wholesalePrice;
  const markupPercent = product.retailPrice > product.wholesalePrice
    ? Math.round(((product.retailPrice - product.wholesalePrice) / product.retailPrice) * 100)
    : 0;

  return (
    <div className="pd-page">
      {/* ── Breadcrumb ── */}
      <div className="pd-breadcrumb">
        <Link href="/warehouse/products" className="pd-bc-link">
          <ArrowLeft size={14} />
          <span>Catalogue</span>
        </Link>
        <ChevronRight size={13} className="pd-bc-sep" />
        <span className="pd-bc-code">{product.productCode}</span>
      </div>

      {/* ── Main Product Card ── */}
      <div className="pd-card">
        {/* Header section */}
        <div className="pd-header">
          <div className="pd-title-group">
            <div className="pd-badges">
              <span className="pd-code-badge">{product.productCode}</span>
              <span className="pd-cat-badge">{product.category}</span>
              <span className="pd-type-badge">{product.pieceType}</span>
            </div>
            <h1 className="pd-name">{product.name}</h1>
            {product.nameHi && <p className="pd-name-hi">{product.nameHi}</p>}
          </div>

          <div className="pd-stock-summary">
            <StockBadge currentStock={currentStock} />
            <span className="pd-valuation">
              Valuation: <strong>{formatCurrencyINR(valuation)}</strong>
            </span>
          </div>
        </div>

        {/* ── Pricing & Metric Grid ── */}
        <div className="pd-metrics-grid">
          <div className="pd-metric-tile">
            <span className="pd-tile-label">Wholesale Rate</span>
            <span className="pd-tile-val pd-tile-val--primary font-mono">
              {formatCurrencyINR(product.wholesalePrice)}
            </span>
            <span className="pd-tile-sub">per finished set</span>
          </div>

          <div className="pd-metric-tile">
            <span className="pd-tile-label">Retail MRP</span>
            <div className="pd-mrp-row">
              <span className="pd-tile-val font-mono">
                {formatCurrencyINR(product.retailPrice)}
              </span>
              {markupPercent > 0 && (
                <span className="pd-markup-badge">+{markupPercent}% markup</span>
              )}
            </div>
            <span className="pd-tile-sub">suggested selling price</span>
          </div>

          <div className="pd-metric-tile">
            <span className="pd-tile-label">Available Sets</span>
            <span className="pd-tile-val pd-tile-val--stock font-mono">
              {currentStock}
            </span>
            <span className="pd-tile-sub">in warehouse racks</span>
          </div>

          <div className="pd-metric-tile">
            <span className="pd-tile-label">Pieces Per Set</span>
            <span className="pd-tile-val pd-tile-val--pieces font-mono">
              {product.piecesPerSet} pcs
            </span>
            <span className="pd-tile-sub">in each bundle</span>
          </div>
        </div>

        {/* ── Details & Composition ── */}
        <div className="pd-details-section">
          {/* Description */}
          <div className="pd-section-block">
            <h3 className="pd-section-heading">Description</h3>
            <p className="pd-desc-text">
              {product.description || 'No description provided for this product style.'}
            </p>
          </div>

          {/* Set Composition Breakdown */}
          {product.pieceBreakdown && product.pieceBreakdown.length > 0 && (
            <div className="pd-section-block">
              <h3 className="pd-section-heading">Set Composition Breakdown</h3>
              <div className="pd-breakdown-list">
                {product.pieceBreakdown.map((item, idx) => (
                  <span key={idx} className="pd-piece-tag">
                    <CheckCircle2 size={13} className="pd-check-icon" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Specification Cards */}
          <div className="pd-specs-grid">
            <div className="pd-spec-box">
              <span className="pd-spec-label">Color</span>
              <strong className="pd-spec-val">{product.color || 'Standard'}</strong>
            </div>
            <div className="pd-spec-box">
              <span className="pd-spec-label">Size Fit</span>
              <strong className="pd-spec-val">{product.size || 'Free Size'}</strong>
            </div>
            <div className="pd-spec-box">
              <span className="pd-spec-label">Collection Season</span>
              <strong className="pd-spec-val">{product.season || 'All-season'}</strong>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .pd-page {
          max-width: 56rem;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          padding-bottom: 2.5rem;
        }

        /* ── Breadcrumb ── */
        .pd-breadcrumb {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
        }

        :global(.pd-bc-link) {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          color: var(--clr-text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: color 140ms ease;
        }
        :global(.pd-bc-link:hover) {
          color: var(--clr-text-primary);
        }

        :global(.pd-bc-sep) {
          color: var(--clr-text-muted);
          opacity: 0.6;
        }

        .pd-bc-code {
          font-family: monospace;
          font-weight: 700;
          color: var(--clr-text-primary);
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 8px;
          border-radius: 6px;
        }

        /* ── Card ── */
        .pd-card {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 16px;
          box-shadow: var(--shadow-card);
          overflow: hidden;
        }

        /* ── Header ── */
        .pd-header {
          padding: 1.5rem 1.75rem;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1.25rem;
          border-bottom: 1px solid var(--clr-border);
        }

        .pd-title-group {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .pd-badges {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .pd-code-badge {
          font-family: monospace;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--clr-accent);
          background: var(--clr-accent-glow);
          border: 1px solid var(--clr-accent);
          padding: 2px 8px;
          border-radius: 6px;
        }

        .pd-cat-badge {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--clr-text-secondary);
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          padding: 2px 8px;
          border-radius: 6px;
        }

        .pd-type-badge {
          font-size: 0.75rem;
          font-weight: 700;
          color: #8b5cf6;
          background: rgba(139, 92, 246, 0.12);
          border: 1px solid rgba(139, 92, 246, 0.25);
          padding: 2px 8px;
          border-radius: 6px;
        }

        .pd-name {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          line-height: 1.25;
          margin-top: 0.25rem;
        }

        .pd-name-hi {
          font-size: 0.875rem;
          color: var(--clr-text-secondary);
        }

        .pd-stock-summary {
          text-align: right;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.35rem;
        }

        .pd-valuation {
          font-size: 0.75rem;
          color: var(--clr-text-muted);
          font-family: monospace;
        }
        .pd-valuation strong {
          color: var(--clr-text-secondary);
        }

        /* ── Metrics Grid ── */
        .pd-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
          padding: 1.5rem 1.75rem;
          border-bottom: 1px solid var(--clr-border);
          background: var(--clr-bg-base);
        }

        .pd-metric-tile {
          background: var(--clr-bg-card);
          border: 1px solid var(--clr-border);
          border-radius: 12px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .pd-tile-label {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          font-weight: 700;
          color: var(--clr-text-muted);
        }

        .pd-tile-val {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--clr-text-primary);
          line-height: 1.2;
        }

        .pd-tile-val--primary {
          color: var(--clr-text-primary);
        }

        .pd-tile-val--stock {
          color: var(--clr-accent);
        }

        .pd-tile-val--pieces {
          color: #8b5cf6;
        }

        .pd-mrp-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .pd-markup-badge {
          font-size: 0.625rem;
          font-weight: 700;
          color: var(--clr-success);
          background: rgba(34, 197, 94, 0.12);
          border-radius: 4px;
          padding: 1px 5px;
        }

        .pd-tile-sub {
          font-size: 0.6875rem;
          color: var(--clr-text-muted);
        }

        /* ── Details Section ── */
        .pd-details-section {
          padding: 1.5rem 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .pd-section-block {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .pd-section-heading {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--clr-text-muted);
        }

        .pd-desc-text {
          font-size: 0.875rem;
          color: var(--clr-text-secondary);
          line-height: 1.6;
        }

        .pd-breakdown-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .pd-piece-tag {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 8px;
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
          font-family: monospace;
          color: var(--clr-text-primary);
          font-weight: 600;
        }

        :global(.pd-check-icon) {
          color: var(--clr-success);
        }

        /* ── Specs Grid ── */
        .pd-specs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          padding-top: 0.5rem;
        }

        .pd-spec-box {
          background: var(--clr-bg-elevated);
          border: 1px solid var(--clr-border);
          border-radius: 10px;
          padding: 0.75rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .pd-spec-label {
          font-size: 0.6875rem;
          color: var(--clr-text-muted);
        }

        .pd-spec-val {
          font-size: 0.8125rem;
          font-weight: 700;
          color: var(--clr-text-primary);
        }

        @media (max-width: 768px) {
          .pd-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .pd-specs-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 500px) {
          .pd-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .pd-stock-summary {
            align-items: flex-start;
            text-align: left;
          }
          .pd-metrics-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
