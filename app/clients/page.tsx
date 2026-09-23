'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useGetClients, Client, useCreateClient } from '../../hooks/useClients';
import { formatCurrencyINR } from '../../utils/formatters';
import TopNav from '../../components/shared/TopNav';

export default function ClientsDirectoryPage() {
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [newClient, setNewClient] = useState({
    name: '',
    nameHi: '',
    shopName: '',
    phone: '',
    whatsapp: '',
    address: '',
    city: '',
    creditLimit: 150000,
    creditPeriod: 30,
    notes: '',
  });

  const { data: clients = [], isLoading } = useGetClients(search || undefined);
  const createClientMutation = useCreateClient();

  // Aggregate metrics
  const totalReceivables = clients.reduce((acc, c) => acc + (c.currentOutstanding || 0), 0);
  const totalPurchases = clients.reduce((acc, c) => acc + (c.totalPurchased || 0), 0);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    await createClientMutation.mutateAsync({
      ...newClient,
      creditLimit: Number(newClient.creditLimit),
      creditPeriod: Number(newClient.creditPeriod),
      currentOutstanding: 0,
      totalPurchased: 0,
      totalPaid: 0,
      creditScore: 'Good',
      isActive: true,
    });
    setIsAddModalOpen(false);
  };

  const getScoreBadgeClass = (score: string) => {
    switch (score) {
      case 'Excellent':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Good':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Fair':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Poor':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'Blocked':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">Client & Boutique Directory</h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage client credit limits, ongoing receivables, and individual payment track records.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all self-start sm:self-auto"
          >
            <span>👤</span> + Add New Client
          </button>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Total Active Clients
            </span>
            <span className="text-2xl font-black text-white font-mono">{clients.length} boutiques</span>
            <span className="text-xs text-slate-400 block mt-1">across Indore, Bhopal, Surat</span>
          </div>

          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Aggregate Outstanding Receivables
            </span>
            <span className="text-2xl font-black text-amber-400 font-mono">
              {formatCurrencyINR(totalReceivables)}
            </span>
            <span className="text-xs text-slate-400 block mt-1">uncollected dues across all shops</span>
          </div>

          <div className="bg-slate-900/80 rounded-2xl p-5 border border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">
              Cumulative Business Volume
            </span>
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {formatCurrencyINR(totalPurchases)}
            </span>
            <span className="text-xs text-slate-400 block mt-1">all-time orders placed</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
          <input
            type="text"
            placeholder="Search by client name, boutique/shop name, phone, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Clients Grid */}
        {isLoading ? (
          <div className="py-20 text-center text-slate-500 text-sm">Loading client directory...</div>
        ) : clients.length === 0 ? (
          <div className="bg-slate-900/40 rounded-2xl p-12 text-center border border-slate-800">
            <p className="text-slate-400 text-sm">No clients found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {clients.map((c) => {
              const utilPct =
                c.creditLimit > 0
                  ? Math.min(Math.round((c.currentOutstanding / c.creditLimit) * 100), 100)
                  : 0;

              return (
                <div
                  key={c._id}
                  className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 hover:border-indigo-500/40 transition-all shadow-lg flex flex-col justify-between"
                >
                  <div>
                    {/* Code & Credit Score badge */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
                        {c.clientCode}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${getScoreBadgeClass(
                          c.creditScore
                        )}`}
                      >
                        {c.creditScore}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">{c.name}</h3>
                    {c.shopName && (
                      <p className="text-xs font-semibold text-slate-300 mt-0.5">🏬 {c.shopName}</p>
                    )}
                    <p className="text-xs text-slate-400 mt-1">
                      📍 {c.city || 'India'} • 📞 {c.phone}
                    </p>

                    {/* Credit Utilization Bar */}
                    <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-400">Current Dues</span>
                        <span className="font-mono font-bold text-amber-400">
                          {formatCurrencyINR(c.currentOutstanding)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            utilPct > 80
                              ? 'bg-rose-500'
                              : utilPct > 50
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${utilPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5 font-mono">
                        <span>Limit: {formatCurrencyINR(c.creditLimit)}</span>
                        <span>{utilPct}% used</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Terms: <strong>{c.creditPeriod} days credit</strong>
                    </span>
                    <Link
                      href={`/clients/${c._id}`}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
                    >
                      Ledger & Profile →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Client Modal */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white">Add New Client / Boutique</h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateClient} className="mt-4 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Client Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Patel"
                      value={newClient.name}
                      onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Boutique / Shop Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Patel Silk House"
                      value={newClient.shopName}
                      onChange={(e) => setNewClient({ ...newClient, shopName: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={newClient.phone}
                      onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">City *</label>
                    <input
                      type="text"
                      required
                      placeholder="Indore"
                      value={newClient.city}
                      onChange={(e) => setNewClient({ ...newClient, city: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Credit Limit (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={newClient.creditLimit}
                      onChange={(e) => setNewClient({ ...newClient, creditLimit: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 mb-1">Credit Period (Days) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={newClient.creditPeriod}
                      onChange={(e) => setNewClient({ ...newClient, creditPeriod: Number(e.target.value) })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Shop Address</label>
                  <textarea
                    rows={2}
                    value={newClient.address}
                    onChange={(e) => setNewClient({ ...newClient, address: e.target.value })}
                    placeholder="Market street, shop number, landmark..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white resize-none"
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
                    disabled={createClientMutation.isPending}
                    className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
                  >
                    {createClientMutation.isPending ? 'Saving...' : 'Add Client'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
