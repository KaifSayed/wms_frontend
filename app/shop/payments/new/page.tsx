'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useGetClients } from '../../../../hooks/useClients';
import { useGetDispatches } from '../../../../hooks/useDispatches';
import { useCreatePayment } from '../../../../hooks/usePayments';
import { formatCurrencyINR } from '../../../../utils/formatters';

export default function RecordPaymentPage() {
  const router = useRouter();
  const { data: clients = [] } = useGetClients();

  const [clientId, setClientId] = useState('');
  const [dispatchId, setDispatchId] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');

  const { data: dispatches = [] } = useGetDispatches({ client: clientId || undefined });
  const createPaymentMutation = useCreatePayment();

  const selectedClient = clients.find((c) => c._id === clientId);
  const pendingDispatches = dispatches.filter((d) => d.amountOutstanding > 0);

  const handleSelectDispatch = (dId: string) => {
    setDispatchId(dId);
    const dsp = dispatches.find((d) => d._id === dId);
    if (dsp && dsp.amountOutstanding > 0) {
      setAmount(dsp.amountOutstanding);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || amount <= 0) {
      alert('Please select client and specify a valid payment amount.');
      return;
    }

    await createPaymentMutation.mutateAsync({
      client: clientId,
      dispatch: dispatchId || undefined,
      amount: Number(amount),
      paymentMethod,
      referenceNumber,
      notes,
    });

    router.push('/shop/payments');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/shop/payments" className="hover:text-white">
          Payments
        </Link>
        <span>/</span>
        <span className="text-white">Record Payment</span>
      </div>

      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        <div className="pb-4 mb-6 border-b border-slate-800">
          <h1 className="text-2xl font-black text-white">Record Client Settlement Payment</h1>
          <p className="text-xs text-slate-400 mt-1">
            Capture incoming funds, reduce client ledger balance, and mark dispatches paid.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Client Selection */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Select Client / Boutique *
            </label>
            <select
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setDispatchId('');
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-indigo-500"
              required
            >
              <option value="">-- Choose Paying Client --</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.clientCode} — {c.name} ({c.shopName || c.city}) — Due:{' '}
                  {formatCurrencyINR(c.currentOutstanding)}
                </option>
              ))}
            </select>
          </div>

          {selectedClient && (
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase">
                  Total Outstanding Balance
                </span>
                <span className="text-lg font-bold font-mono text-amber-400">
                  {formatCurrencyINR(selectedClient.currentOutstanding)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block text-[10px] uppercase">Credit Score</span>
                <span className="font-bold text-white">{selectedClient.creditScore}</span>
              </div>
            </div>
          )}

          {/* Link to specific dispatch (optional) */}
          {clientId && (
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">
                Link to Invoice / Dispatch (Optional)
              </label>
              <select
                value={dispatchId}
                onChange={(e) => handleSelectDispatch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
              >
                <option value="">-- Apply to Oldest Ledger Dues / General Advance --</option>
                {pendingDispatches.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.dispatchNumber} — Invoiced: {formatCurrencyINR(d.totalAmount)} (Due:{' '}
                    {formatCurrencyINR(d.amountOutstanding)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Amount & Method */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">
                Amount Received (₹) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1.5">Payment Method *</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
              >
                <option value="UPI">UPI (Google Pay, PhonePe, Paytm)</option>
                <option value="Bank Transfer">Bank Transfer (NEFT / RTGS / IMPS)</option>
                <option value="Cash">Cash Handover</option>
                <option value="Cheque">Bank Cheque</option>
              </select>
            </div>
          </div>

          {/* Reference # */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">
              Reference / Transaction ID / Cheque #
            </label>
            <input
              type="text"
              placeholder="e.g. UPI Ref #408912384920 or Cheque #891201"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono placeholder-slate-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment remarks or receiver memo..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Link
              href="/shop/payments"
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createPaymentMutation.isPending || amount <= 0}
              className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-950 rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
            >
              {createPaymentMutation.isPending ? 'Processing...' : 'Record Payment (₹)'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
