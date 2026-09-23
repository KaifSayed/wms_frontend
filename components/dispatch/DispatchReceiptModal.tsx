'use client';

import React from 'react';
import { Dispatch } from '../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';

interface DispatchReceiptModalProps {
  dispatch: Dispatch | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DispatchReceiptModal({ dispatch, isOpen, onClose }: DispatchReceiptModalProps) {
  if (!isOpen || !dispatch) return null;

  const handlePrint = () => {
    window.print();
  };

  const client = dispatch.client;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
        {/* Modal Controls - hidden in print */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 bg-slate-900/90 backdrop-blur border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white">Dispatch Receipt</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-400 border border-indigo-800">
              {dispatch.dispatchNumber}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow transition-colors"
            >
              🖨️ Print Receipt
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper */}
        <div className="p-8 print:p-0 bg-white text-slate-900 font-sans print:bg-white print:text-black">
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                Vastra Warehouse
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">Plot 45, Textile Park, Indore, MP | Ph: +91 98765 43210</p>
              <p className="text-[11px] font-mono text-slate-500 mt-1">GSTIN: 23AABCV1234F1Z8</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Dispatch Slip / Delivery Challan
              </span>
              <span className="text-lg font-mono font-bold text-slate-900 block mt-0.5">
                {dispatch.dispatchNumber}
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">
                Date: {formatDate(dispatch.dispatchDate)}
              </span>
            </div>
          </div>

          {/* Client & Dispatcher Details */}
          <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 rounded-lg border border-slate-200 mb-6 text-xs">
            <div>
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Billed / Dispatched To:
              </span>
              <p className="text-sm font-bold text-slate-900">{client?.name}</p>
              {client?.shopName && <p className="text-xs font-semibold text-slate-700">{client.shopName}</p>}
              {client?.address && <p className="text-slate-600 mt-0.5">{client.address}, {client.city}</p>}
              <p className="text-slate-600 mt-0.5">Phone: {client?.phone}</p>
            </div>
            <div className="text-right">
              <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Dispatch Summary:
              </span>
              <p className="text-slate-700">Payment Terms: <strong>{dispatch.paymentType}</strong></p>
              <p className="text-slate-700 mt-0.5">
                Status: <strong className="uppercase">{dispatch.status}</strong>
              </p>
              {dispatch.dispatchedBy && (
                <p className="text-slate-600 mt-0.5">Prepared By: {dispatch.dispatchedBy.name}</p>
              )}
            </div>
          </div>

          {/* Item Table */}
          <table className="w-full text-xs text-left mb-6 border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-300 bg-slate-100 text-slate-700 uppercase font-semibold">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Product Description</th>
                <th className="py-2.5 px-3 text-right">Quantity (Sets)</th>
                <th className="py-2.5 px-3 text-right">Rate / Set (₹)</th>
                <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {dispatch.items.map((item, idx) => {
                const prod = typeof item.product === 'object' ? item.product : null;
                return (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2.5 px-3 text-slate-500 font-mono">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-slate-900">
                        {prod ? prod.name : 'Dress Style'}
                      </span>
                      {prod?.productCode && (
                        <span className="text-[10px] text-slate-500 font-mono ml-2">
                          ({prod.productCode})
                        </span>
                      )}
                      {prod?.pieceType && (
                        <span className="block text-[10px] text-slate-500">
                          {prod.pieceType} bundle
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800">
                      {item.quantitySets} sets
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                      {formatCurrencyINR(item.pricePerSet)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrencyINR(item.totalAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Financial Breakdown */}
          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 text-slate-600">
                <span>Subtotal:</span>
                <span className="font-mono font-semibold">{formatCurrencyINR(dispatch.totalAmount)}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-600">
                <span>Amount Paid:</span>
                <span className="font-mono text-emerald-700 font-semibold">
                  {formatCurrencyINR(dispatch.amountPaid)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-t-2 border-slate-900 text-sm font-bold text-slate-900">
                <span>Balance Due:</span>
                <span className="font-mono text-rose-700">
                  {formatCurrencyINR(dispatch.amountOutstanding)}
                </span>
              </div>
            </div>
          </div>

          {/* Notes & Terms */}
          {dispatch.notes && (
            <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs text-slate-600 mb-6">
              <strong>Notes:</strong> {dispatch.notes}
            </div>
          )}

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300 text-xs text-slate-600">
            <div>
              <p className="font-semibold mb-8">Receiver's Signature / Seal:</p>
              <div className="border-b border-dashed border-slate-400 w-48" />
            </div>
            <div className="text-right">
              <p className="font-semibold mb-8">Authorized Signatory (Warehouse):</p>
              <div className="border-b border-dashed border-slate-400 w-48 ml-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
