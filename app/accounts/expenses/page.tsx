'use client';

import React, { useState } from 'react';
import {
  useGetExpenses,
  useCreateExpense,
  useApproveExpense,
  useRejectExpense,
  useMarkExpensePaid,
} from '../../../hooks/useExpenses';
import { formatCurrencyINR, formatDate } from '../../../utils/formatters';

const CATEGORIES = [
  'All',
  'Transport',
  'Tea & Refreshments',
  'Misc Work',
  'Utilities',
  'Repairs',
  'Other',
] as const;

export default function ExpensesManagementPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Expense state
  const [category, setCategory] = useState('Transport');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(500);
  const [notes, setNotes] = useState('');

  const { data: expenses = [], isLoading } = useGetExpenses({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
  });

  const createExpenseMutation = useCreateExpense();
  const approveMutation = useApproveExpense();
  const rejectMutation = useRejectExpense();
  const markPaidMutation = useMarkExpensePaid();

  // Summary Metrics
  const totalApprovedPaid = expenses
    .filter((e) => e.status === 'Approved' || e.status === 'Paid')
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

  const pendingCount = expenses.filter((e) => e.status === 'Pending').length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount <= 0) return;

    await createExpenseMutation.mutateAsync({
      category,
      description,
      amount: Number(amount),
      notes,
    });
    setIsAddModalOpen(false);
    setDescription('');
    setAmount(500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">Operating Expense Tracker</h1>
          <p className="text-xs text-slate-400 mt-1">
            Audit daily godown, transport, and refreshment expenses with multi-tier approval.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all self-start sm:self-auto"
        >
          <span>🧾</span> + Submit Expense Claim
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Approved & Paid Out
          </span>
          <span className="text-2xl font-black text-rose-400 font-mono">
            {formatCurrencyINR(totalApprovedPaid)}
          </span>
          <span className="text-xs text-slate-400 block mt-1">operational overhead</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Pending Approval Queue
          </span>
          <span
            className={`text-2xl font-black font-mono ${
              pendingCount > 0 ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {pendingCount} claims
          </span>
          <span className="text-xs text-slate-400 block mt-1">awaiting manager review</span>
        </div>

        <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
            Logged Claims Count
          </span>
          <span className="text-2xl font-black text-white font-mono">{expenses.length} claims</span>
          <span className="text-xs text-slate-400 block mt-1">in current ledger cycle</span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expenses Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Description</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Approval Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading expenses...
                  </td>
                </tr>
              ) : expenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No expense records found.
                  </td>
                </tr>
              ) : (
                expenses.map((e) => (
                  <tr key={e._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-indigo-400">
                      {e.expenseCode}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-semibold text-slate-200">
                        {e.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-white font-medium max-w-sm">
                      {e.description}
                      {e.notes && <span className="block text-[10px] text-slate-400">{e.notes}</span>}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                      {formatDate(e.expenseDate)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-400 text-sm">
                      {formatCurrencyINR(e.amount)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          e.status === 'Paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : e.status === 'Approved'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            : e.status === 'Rejected'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {e.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => approveMutation.mutate(e._id)}
                              className="px-2.5 py-1 text-xs font-semibold text-emerald-400 bg-emerald-950/60 hover:bg-emerald-600 hover:text-white rounded border border-emerald-800/40 transition-colors"
                            >
                              ✓ Approve
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate({ id: e._id })}
                              className="px-2.5 py-1 text-xs font-semibold text-rose-400 bg-rose-950/60 hover:bg-rose-600 hover:text-white rounded border border-rose-800/40 transition-colors"
                            >
                              ✕ Reject
                            </button>
                          </>
                        )}
                        {e.status === 'Approved' && (
                          <button
                            onClick={() => markPaidMutation.mutate(e._id)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                        {e.status === 'Paid' && (
                          <span className="text-[11px] text-slate-500 font-mono">Disbursed ✓</span>
                        )}
                        {e.status === 'Rejected' && (
                          <span className="text-[11px] text-slate-500 font-mono">Declined</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Expense Claim Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Log Operational Expense Claim</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Expense Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none"
                >
                  <option value="Transport">Transport (Tempo freight, rickshaw)</option>
                  <option value="Tea & Refreshments">Tea & Refreshments (Staff tea/water)</option>
                  <option value="Misc Work">Misc Work (Packaging boxes, tape, rolls)</option>
                  <option value="Utilities">Utilities (Electricity, internet)</option>
                  <option value="Repairs">Repairs (Godown welding, shelves, machines)</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Amount Disbursed (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Description of Expense *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. 5 rolls of brown packing tape and marker pens"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white resize-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">
                  Receipt / Voucher Reference
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bill #819 or Cash Memo"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createExpenseMutation.isPending || amount <= 0}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
                >
                  {createExpenseMutation.isPending ? 'Logging...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
