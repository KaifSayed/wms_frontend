'use client';

import React, { useState } from 'react';
import { useReceiveGoods } from '../../hooks/useWarehouseStock';
import { Product } from '../../hooks/useProducts';

interface ReceiveGoodsModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  selectedProductId?: string;
}

export default function ReceiveGoodsModal({
  isOpen,
  onClose,
  products,
  selectedProductId,
}: ReceiveGoodsModalProps) {
  const [productId, setProductId] = useState(selectedProductId || (products[0]?._id || ''));
  const [setsReceived, setSetsReceived] = useState<number>(50);
  const [notes, setNotes] = useState('');

  const receiveMutation = useReceiveGoods();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || setsReceived <= 0) return;

    await receiveMutation.mutateAsync({
      productId,
      setsReceived: Number(setsReceived),
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white">Receive Stock (Goods Inward)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Add finished dress bundles/sets to warehouse stock
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Product *
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
              required
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.productCode} — {p.name} ({p.pieceType})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Sets / Bundles Received *
            </label>
            <input
              type="number"
              min="1"
              value={setsReceived}
              onChange={(e) => setSetsReceived(parseInt(e.target.value) || 0)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-indigo-500 transition-colors"
              required
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Stock is strictly tracked in SETS (1 set = 1 sellable dress bundle)
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Notes / Inward Bill Reference
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Batch #B2026-006 received from central karkhana"
              rows={3}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={receiveMutation.isPending}
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 rounded-lg shadow-lg shadow-indigo-600/30 transition-all"
            >
              {receiveMutation.isPending ? 'Receiving...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
