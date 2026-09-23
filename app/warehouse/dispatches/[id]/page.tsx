'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useGetDispatch, useUpdateDispatchStatus } from '../../../../hooks/useDispatches';
import { formatCurrencyINR, formatDate } from '../../../../utils/formatters';

export default function DispatchDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const { data: dispatch, isLoading } = useGetDispatch(id);
  const updateStatusMutation = useUpdateDispatchStatus(id);

  if (isLoading) {
    return <div className="py-20 text-center text-slate-500">Loading dispatch details...</div>;
  }

  if (!dispatch) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-xl font-bold text-white">Dispatch Not Found</h2>
        <Link href="/warehouse/dispatches" className="text-xs text-indigo-400 mt-2 inline-block">
          ← Back to Dispatches
        </Link>
      </div>
    );
  }

  const client = dispatch.client;

  const handlePrint = () => {
    window.print();
  };

  const handleStatusChange = async (newStatus: string) => {
    await updateStatusMutation.mutateAsync(newStatus);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top action bar - hidden during print */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Link href="/warehouse/dispatches" className="hover:text-white">
            Dispatches
          </Link>
          <span>/</span>
          <span className="font-mono text-white">{dispatch.dispatchNumber}</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick status toggle */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Status:</span>
            <select
              value={dispatch.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-white focus:outline-none"
            >
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
          >
            🖨️ Print Slip
          </button>
        </div>
      </div>

      {/* Printable Delivery Challan / Dispatch Card */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0">
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-black uppercase text-slate-900 tracking-tight">
              Vastra Warehouse Pvt. Ltd.
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">Plot 45, Textile Park, Indore, MP | Ph: +91 98765 43210</p>
            <p className="text-[11px] font-mono text-slate-500 mt-1">GSTIN: 23AABCV1234F1Z8</p>
          </div>

          <div className="text-right">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Dispatch Delivery Challan
            </span>
            <span className="text-xl font-mono font-black text-slate-900 block mt-0.5">
              {dispatch.dispatchNumber}
            </span>
            <span className="text-xs text-slate-600 block mt-0.5">
              Date: {formatDate(dispatch.dispatchDate)}
            </span>
            <span
              className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                dispatch.status === 'Paid'
                  ? 'bg-emerald-100 text-emerald-800'
                  : dispatch.status === 'Overdue'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              Status: {dispatch.status}
            </span>
          </div>
        </div>

        {/* Client & Terms Grid */}
        <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6 text-xs">
          <div>
            <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Consignee (Billed To):
            </span>
            <p className="text-sm font-bold text-slate-900">{client?.name}</p>
            {client?.shopName && <p className="text-xs font-semibold text-slate-700">{client.shopName}</p>}
            {client?.address && <p className="text-slate-600 mt-0.5">{client.address}, {client.city}</p>}
            <p className="text-slate-600 mt-0.5">Phone: {client?.phone}</p>
          </div>

          <div className="text-right space-y-1">
            <span className="font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Payment Terms:
            </span>
            <p className="text-slate-700">Type: <strong>{dispatch.paymentType}</strong></p>
            <p className="text-slate-700">
              Total Invoiced: <strong>{formatCurrencyINR(dispatch.totalAmount)}</strong>
            </p>
            <p className="text-slate-700">
              Paid to Date:{' '}
              <strong className="text-emerald-700">{formatCurrencyINR(dispatch.amountPaid)}</strong>
            </p>
            <p className="text-rose-700 font-bold">
              Outstanding Due: {formatCurrencyINR(dispatch.amountOutstanding)}
            </p>
          </div>
        </div>

        {/* Line Items Table */}
        <table className="w-full text-xs text-left mb-6 border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-300 bg-slate-100 text-slate-700 uppercase font-semibold">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Dress Style & Code</th>
              <th className="py-2.5 px-3 text-right">Quantity (Sets)</th>
              <th className="py-2.5 px-3 text-right">Rate / Set (₹)</th>
              <th className="py-2.5 px-3 text-right">Total Amount (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {dispatch.items.map((item, idx) => {
              const prod = typeof item.product === 'object' ? item.product : null;
              return (
                <tr key={idx}>
                  <td className="py-2.5 px-3 text-slate-500 font-mono">{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-slate-900">
                      {prod ? prod.name : 'Dress Item'}
                    </span>
                    {prod?.productCode && (
                      <span className="text-[10px] text-slate-500 font-mono ml-2">
                        ({prod.productCode})
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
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

        {/* Totals Summary */}
        <div className="flex justify-end mb-8">
          <div className="w-64 space-y-1 text-xs">
            <div className="flex justify-between py-1 text-slate-600">
              <span>Invoice Subtotal:</span>
              <span className="font-mono font-semibold">{formatCurrencyINR(dispatch.totalAmount)}</span>
            </div>
            <div className="flex justify-between py-1 text-slate-600">
              <span>Amount Received:</span>
              <span className="font-mono text-emerald-700 font-semibold">
                {formatCurrencyINR(dispatch.amountPaid)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-t-2 border-slate-900 text-sm font-bold text-slate-900">
              <span>Amount Balance:</span>
              <span className="font-mono text-rose-700">
                {formatCurrencyINR(dispatch.amountOutstanding)}
              </span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {dispatch.notes && (
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 mb-8">
            <strong>Notes:</strong> {dispatch.notes}
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300 text-xs text-slate-600">
          <div>
            <p className="font-semibold mb-8">Client Receiver's Signature & Stamp:</p>
            <div className="border-b border-dashed border-slate-400 w-48" />
          </div>
          <div className="text-right">
            <p className="font-semibold mb-8">Authorized Warehouse In-Charge:</p>
            <div className="border-b border-dashed border-slate-400 w-48 ml-auto" />
          </div>
        </div>
      </div>
    </div>
  );
}
