'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '../../hooks/useProducts';
import StockBadge from './StockBadge';
import { formatCurrencyINR } from '../../utils/formatters';

interface ProductCardProps {
  product: Product;
  stock?: number;
  onEdit?: (product: Product) => void;
}

export default function ProductCard({ product, stock = 100, onEdit }: ProductCardProps) {
  const marginPct =
    product.retailPrice > product.wholesalePrice
      ? Math.round(((product.retailPrice - product.wholesalePrice) / product.retailPrice) * 100)
      : 0;

  return (
    <div className="group relative bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-xl p-5 transition-all duration-200 hover:shadow-xl hover:shadow-indigo-500/5 flex flex-col justify-between">
      {/* Top row: Code & Category */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-mono font-semibold text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
            {product.productCode}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
              {product.category}
            </span>
            <span className="text-[11px] font-medium bg-purple-950/60 text-purple-300 px-2 py-0.5 rounded border border-purple-800/40">
              {product.pieceType}
            </span>
          </div>
        </div>

        {/* Product Names */}
        <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">
          {product.name}
        </h3>
        {product.nameHi && (
          <p className="text-xs text-slate-400 font-sans mt-0.5">{product.nameHi}</p>
        )}

        {/* Description */}
        {product.description && (
          <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}

        {/* Piece Breakdown chips */}
        {product.pieceBreakdown && product.pieceBreakdown.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {product.pieceBreakdown.map((part, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800"
              >
                ✓ {part}
              </span>
            ))}
          </div>
        )}

        {/* Tags: Color, Season */}
        <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-400">
          {product.color && <span>🎨 {product.color}</span>}
          {product.season && <span>🌤️ {product.season}</span>}
          {product.batchNumber && <span className="font-mono">📦 {product.batchNumber}</span>}
        </div>
      </div>

      {/* Pricing & Stock Footer */}
      <div className="mt-5 pt-4 border-t border-slate-800/80">
        <div className="flex items-end justify-between mb-3">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Wholesale Price / Set
            </span>
            <span className="text-lg font-bold text-white font-mono">
              {formatCurrencyINR(product.wholesalePrice)}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
              Retail MRP
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-300 font-mono">
                {formatCurrencyINR(product.retailPrice)}
              </span>
              {marginPct > 0 && (
                <span className="text-[10px] font-bold text-emerald-400 font-mono bg-emerald-950/60 px-1.5 py-0.2 rounded">
                  +{marginPct}%
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <StockBadge currentStock={stock} />

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(product)}
                className="text-xs text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded transition-colors"
                title="Edit Product"
              >
                ✏️
              </button>
            )}
            <Link
              href={`/warehouse/products/${product._id}`}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
