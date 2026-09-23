'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetStock } from '../../../hooks/useWarehouseStock';
import { useGetProducts } from '../../../hooks/useProducts';
import StockBadge from '../../../components/warehouse/StockBadge';
import ReceiveGoodsModal from '../../../components/warehouse/ReceiveGoodsModal';
import { formatCurrencyINR } from '../../../utils/formatters';

export default function StockOverviewPage() {
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>();
  const [filter, setFilter] = useState<'All' | 'LowStock' | 'InStock'>('All');

  const { data: stockItems = [], isLoading } = useGetStock();
  const { data: products = [] } = useGetProducts();

  // Summary Metrics
  const totalSets = stockItems.reduce((acc, curr) => acc + (curr.currentStock || 0), 0);
  const totalReceived = stockItems.reduce((acc, curr) => acc + (curr.totalSetsReceived || 0), 0);
  const totalDispatched = stockItems.reduce((acc, curr) => acc + (curr.totalSetsDispatched || 0), 0);
  const lowStockCount = stockItems.filter((s) => s.currentStock < 10).length;

  const totalValuation = stockItems.reduce((acc, curr) => {
    const prod = typeof curr.product === 'object' ? curr.product : null;
    const price = prod?.wholesalePrice || 0;
    return acc + (curr.currentStock || 0) * price;
  }, 0);

  const filteredItems = stockItems.filter((item) => {
    if (filter === 'LowStock') return item.currentStock < 10;
    if (filter === 'InStock') return item.currentStock >= 10;
    return true;
  });

  const handleOpenReceive = (prodId?: string) => {
    setSelectedProductId(prodId);
    setIsReceiveModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Warehouse Stock & Inventory</h1>
          <p className="text-xs text-slate-400 mt-1">
            Track physical bundle sets, inward goods receipts, and dispatch deductions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/warehouse/dispatches/new"
            className="px-3.5 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
          >
            🚚 New Dispatch
          </Link>
          <button
            onClick={() => handleOpenReceive()}
            className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
          >
            + Inward Stock (Receive Goods)
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Current Stock On-Hand
          </span>
          <span className="text-2xl font-black text-white font-mono">{totalSets} sets</span>
          <span className="text-[11px] text-slate-400 block mt-1">in central warehouse</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Wholesale Inventory Valuation
          </span>
          <span className="text-2xl font-black text-emerald-400 font-mono">
            {formatCurrencyINR(totalValuation)}
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">asset holding value</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Total Dispatched
          </span>
          <span className="text-2xl font-black text-indigo-400 font-mono">
            {totalDispatched} sets
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">delivered to clients</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Low Stock Alerts
          </span>
          <span
            className={`text-2xl font-black font-mono ${
              lowStockCount > 0 ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {lowStockCount} items
          </span>
          <span className="text-[11px] text-slate-400 block mt-1">under 10 sets limit</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['All', 'InStock', 'LowStock'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filter === tab
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {tab === 'All' ? 'All Stock' : tab === 'InStock' ? 'In Stock (≥10)' : 'Low Stock (<10)'}
          </button>
        ))}
      </div>

      {/* Stock Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Product Code & Style</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4 text-right">Wholesale Rate</th>
                <th className="py-3.5 px-4 text-center">Current Stock</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Holding Value</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading stock records...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No stock records found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const prod = typeof item.product === 'object' ? item.product : null;
                  const price = prod?.wholesalePrice || 0;
                  const value = item.currentStock * price;

                  return (
                    <tr key={item._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-indigo-400 font-bold">
                            {prod?.productCode || 'PROD'}
                          </span>
                          <span className="font-bold text-white">{prod?.name || 'Dress Style'}</span>
                        </div>
                        {prod?.nameHi && (
                          <span className="text-[11px] text-slate-400 block">{prod.nameHi}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px]">
                          {prod?.category || 'Dress'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-300">
                        {formatCurrencyINR(price)}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-white text-sm">
                        {item.currentStock} sets
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <StockBadge currentStock={item.currentStock} />
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                        {formatCurrencyINR(value)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenReceive(prod?._id)}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-600 rounded-lg border border-indigo-800/40 transition-all"
                        >
                          + Receive
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receive Modal */}
      <ReceiveGoodsModal
        isOpen={isReceiveModalOpen}
        onClose={() => setIsReceiveModalOpen(false)}
        products={products}
        selectedProductId={selectedProductId}
      />
    </div>
  );
}
