'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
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
    return <div className="py-20 text-center text-slate-500">Loading product details...</div>;
  }

  if (!product) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-white">Product Not Found</h2>
        <Link href="/warehouse/products" className="text-xs text-indigo-400 mt-2 inline-block">
          ← Back to Catalogue
        </Link>
      </div>
    );
  }

  const currentStock = stockItem?.currentStock ?? 100;
  const valuation = currentStock * product.wholesalePrice;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/warehouse/products" className="hover:text-white">
          Catalogue
        </Link>
        <span>/</span>
        <span className="text-white font-mono">{product.productCode}</span>
      </div>

      {/* Main Product Header Card */}
      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-800">
                {product.productCode}
              </span>
              <span className="text-xs font-medium text-slate-300 bg-slate-800 px-2.5 py-0.5 rounded">
                {product.category}
              </span>
              <span className="text-xs font-medium text-purple-300 bg-purple-950 px-2.5 py-0.5 rounded border border-purple-800">
                {product.pieceType}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">{product.name}</h1>
            {product.nameHi && <p className="text-sm text-slate-400 mt-1">{product.nameHi}</p>}
          </div>

          <div className="text-right">
            <StockBadge currentStock={currentStock} />
            <span className="text-[11px] text-slate-400 block mt-1 font-mono">
              Valuation: {formatCurrencyINR(valuation)}
            </span>
          </div>
        </div>

        {/* Pricing & Specification Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-800">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Wholesale Rate
            </span>
            <span className="text-xl font-bold text-white font-mono">
              {formatCurrencyINR(product.wholesalePrice)}
            </span>
            <span className="text-[10px] text-slate-500 block">per finished set</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Retail MRP
            </span>
            <span className="text-xl font-bold text-slate-200 font-mono">
              {formatCurrencyINR(product.retailPrice)}
            </span>
            <span className="text-[10px] text-emerald-400 font-semibold block">
              +
              {Math.round(
                ((product.retailPrice - product.wholesalePrice) / product.retailPrice) * 100
              )}
              % markup
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Available Sets
            </span>
            <span className="text-xl font-bold text-indigo-400 font-mono">{currentStock}</span>
            <span className="text-[10px] text-slate-500 block">in warehouse rack</span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Pieces Per Set
            </span>
            <span className="text-xl font-bold text-purple-400 font-mono">
              {product.piecesPerSet} pcs
            </span>
            <span className="text-[10px] text-slate-500 block">in each bundle</span>
          </div>
        </div>

        {/* Description & Piece Details */}
        <div className="pt-6 space-y-4">
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Description
            </h4>
            <p className="text-sm text-slate-200 leading-relaxed">
              {product.description || 'No description provided.'}
            </p>
          </div>

          {product.pieceBreakdown && product.pieceBreakdown.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Set Composition Breakdown
              </h4>
              <div className="flex flex-wrap gap-2">
                {product.pieceBreakdown.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-slate-950 text-slate-300 text-xs rounded-lg border border-slate-800 font-mono"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-3 bg-slate-950/60 rounded-lg">
              <span className="text-slate-500 block">Color</span>
              <strong className="text-white">{product.color || 'Standard'}</strong>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-lg">
              <span className="text-slate-500 block">Size Fit</span>
              <strong className="text-white">{product.size || 'Free Size'}</strong>
            </div>
            <div className="p-3 bg-slate-950/60 rounded-lg">
              <span className="text-slate-500 block">Collection Season</span>
              <strong className="text-white">{product.season || 'All-season'}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
