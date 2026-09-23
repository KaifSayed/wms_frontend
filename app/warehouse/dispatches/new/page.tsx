'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGetClients } from '../../../../hooks/useClients';
import { useGetProducts } from '../../../../hooks/useProducts';
import { useGetStock } from '../../../../hooks/useWarehouseStock';
import { useCreateDispatch } from '../../../../hooks/useDispatches';
import { formatCurrencyINR } from '../../../../utils/formatters';

interface FormItem {
  productId: string;
  quantitySets: number;
  pricePerSet: number;
}

export default function NewDispatchPage() {
  const router = useRouter();
  const { data: clients = [] } = useGetClients();
  const { data: products = [] } = useGetProducts();
  const { data: stockItems = [] } = useGetStock();

  const [clientId, setClientId] = useState('');
  const [paymentType, setPaymentType] = useState('Credit');
  const [notes, setNotes] = useState('');

  // Multi-item rows
  const [items, setItems] = useState<FormItem[]>([
    { productId: '', quantitySets: 10, pricePerSet: 0 },
  ]);

  const createDispatchMutation = useCreateDispatch();

  // Stock lookup map
  const stockMap = React.useMemo(() => {
    const map: Record<string, number> = {};
    stockItems.forEach((s) => {
      const pId = typeof s.product === 'object' ? s.product._id : s.product;
      map[pId] = s.currentStock;
    });
    return map;
  }, [stockItems]);

  const selectedClient = clients.find((c) => c._id === clientId);

  const handleProductChange = (index: number, pId: string) => {
    const prod = products.find((p) => p._id === pId);
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      productId: pId,
      pricePerSet: prod?.wholesalePrice || 0,
    };
    setItems(newItems);
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const newItems = [...items];
    newItems[index].quantitySets = qty;
    setItems(newItems);
  };

  const handlePriceChange = (index: number, price: number) => {
    const newItems = [...items];
    newItems[index].pricePerSet = price;
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([...items, { productId: '', quantitySets: 10, pricePerSet: 0 }]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const grandTotal = items.reduce(
    (acc, curr) => acc + (curr.quantitySets || 0) * (curr.pricePerSet || 0),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      alert('Please select a destination client.');
      return;
    }

    const validItems = items.filter((item) => item.productId && item.quantitySets > 0);
    if (validItems.length === 0) {
      alert('Please select at least one valid product line.');
      return;
    }

    // Check stock availability
    for (const item of validItems) {
      const avail = stockMap[item.productId] ?? 0;
      if (item.quantitySets > avail) {
        const prod = products.find((p) => p._id === item.productId);
        alert(
          `Insufficient stock for ${prod?.name}. Requested: ${item.quantitySets} sets, Available: ${avail} sets.`
        );
        return;
      }
    }

    const payload = {
      client: clientId,
      items: validItems.map((item) => ({
        product: item.productId,
        quantitySets: Number(item.quantitySets),
        pricePerSet: Number(item.pricePerSet),
        totalAmount: Number(item.quantitySets) * Number(item.pricePerSet),
      })),
      paymentType,
      notes,
    };

    await createDispatchMutation.mutateAsync(payload);
    router.push('/warehouse/dispatches');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/warehouse/dispatches" className="hover:text-white">
          Dispatches
        </Link>
        <span>/</span>
        <span className="text-white">New Dispatch</span>
      </div>

      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        <div className="pb-4 mb-6 border-b border-slate-800">
          <h1 className="text-2xl font-black text-white">Create New Delivery Dispatch</h1>
          <p className="text-xs text-slate-400 mt-1">
            Deduct bundle sets from inventory and record client delivery challan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          {/* Client & Payment Terms Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">
                Select Client / Boutique *
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                required
              >
                <option value="">-- Choose Client --</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.clientCode} — {c.name} ({c.shopName || c.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Payment Terms *</label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
              >
                <option value="Credit">Credit (Post-payment)</option>
                <option value="Advance">Advance Paid</option>
                <option value="Cash">Cash on Delivery</option>
                <option value="Partial">Partial Advance</option>
              </select>
            </div>

            {selectedClient && (
              <div className="p-2.5 bg-slate-900/60 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
                  Client Credit Standing
                </span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-bold text-white">{selectedClient.creditScore}</span>
                  <span className="font-mono text-rose-400 font-bold">
                    Due: {formatCurrencyINR(selectedClient.currentOutstanding)}
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Limit: {formatCurrencyINR(selectedClient.creditLimit)}
                </span>
              </div>
            )}
          </div>

          {/* Product Items Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Dispatch Line Items (Sets)
              </h3>
              <button
                type="button"
                onClick={addItemRow}
                className="px-3 py-1 text-xs font-bold text-indigo-400 hover:text-white bg-indigo-950/60 hover:bg-indigo-600 rounded-lg border border-indigo-800/40 transition-all"
              >
                + Add Another Style
              </button>
            </div>

            <div className="space-y-3">
              {items.map((row, idx) => {
                const availStock = stockMap[row.productId] ?? 0;
                const lineTotal = (row.quantitySets || 0) * (row.pricePerSet || 0);

                return (
                  <div
                    key={idx}
                    className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center gap-3"
                  >
                    <div className="flex-1 w-full">
                      <label className="block text-[10px] text-slate-500 mb-1">Product Style *</label>
                      <select
                        value={row.productId}
                        onChange={(e) => handleProductChange(idx, e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-xs focus:outline-none"
                        required
                      >
                        <option value="">-- Select Dress Style --</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.productCode} — {p.name} ({p.pieceType})
                          </option>
                        ))}
                      </select>
                      {row.productId && (
                        <span className="text-[10px] text-slate-500 mt-1 block">
                          Stock available:{' '}
                          <strong className={availStock < 10 ? 'text-amber-400' : 'text-emerald-400'}>
                            {availStock} sets
                          </strong>
                        </span>
                      )}
                    </div>

                    <div className="w-28">
                      <label className="block text-[10px] text-slate-500 mb-1">Sets *</label>
                      <input
                        type="number"
                        min="1"
                        max={availStock || 9999}
                        value={row.quantitySets}
                        onChange={(e) => handleQuantityChange(idx, parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono"
                        required
                      />
                    </div>

                    <div className="w-32">
                      <label className="block text-[10px] text-slate-500 mb-1">Rate / Set (₹) *</label>
                      <input
                        type="number"
                        min="1"
                        value={row.pricePerSet}
                        onChange={(e) => handlePriceChange(idx, parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white font-mono"
                        required
                      />
                    </div>

                    <div className="w-32 text-right">
                      <label className="block text-[10px] text-slate-500 mb-1">Line Total</label>
                      <div className="p-2 text-sm font-bold font-mono text-white">
                        {formatCurrencyINR(lineTotal)}
                      </div>
                    </div>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        className="text-rose-400 hover:text-rose-300 p-2 text-sm mt-4 sm:mt-0"
                        title="Remove row"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Dispatch Instructions / Transporter Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Sent via Indore-Bhopal Fast Parcel Service, Docket #7819"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white resize-none"
            />
          </div>

          {/* Grand Total Footer */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-slate-400 block text-xs">Total Invoiced Amount</span>
              <span className="text-2xl font-black font-mono text-indigo-400">
                {formatCurrencyINR(grandTotal)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/warehouse/dispatches"
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={createDispatchMutation.isPending || grandTotal <= 0}
                className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-950 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
              >
                {createDispatchMutation.isPending ? 'Generating Dispatch...' : 'Confirm & Dispatch'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
