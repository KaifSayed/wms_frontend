'use client';

import React, { useState, useEffect } from 'react';
import { useGetSettings, useUpdateSettings, SystemSettings } from '../../../hooks/useAdmin';

export default function SystemSettingsPage() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettingsMutation = useUpdateSettings();

  const [formData, setFormData] = useState<Partial<SystemSettings>>({
    businessName: 'Vastra Warehouse Pvt. Ltd.',
    businessNameHi: 'वस्त्रा वेयरहाउस',
    businessAddress: 'Plot 45, Textile Park, Indore, MP',
    businessPhone: '+91 98765 43210',
    businessEmail: 'info@vastrawms.com',
    defaultCreditPeriodDays: 30,
    lowStockThreshold: 10,
    currency: 'INR',
    currencySymbol: '₹',
    enableEmailAlerts: true,
    enableWhatsappReceipts: true,
  });

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettingsMutation.mutateAsync(formData);
    alert('System settings updated successfully!');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-white">System Configuration & Policies</h1>
        <p className="text-xs text-slate-400 mt-1">
          Customize enterprise entity info, challan headers, credit defaults, and inventory thresholds.
        </p>
      </div>

      <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800 shadow-xl">
        {isLoading ? (
          <div className="py-12 text-center text-slate-500 text-xs">Loading configuration...</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 text-xs">
            {/* Business Identity */}
            <div>
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
                Business & Challan Header Identity
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Company Name (English)
                  </label>
                  <input
                    type="text"
                    value={formData.businessName || ''}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Company Name (Hindi)
                  </label>
                  <input
                    type="text"
                    value={formData.businessNameHi || ''}
                    onChange={(e) => setFormData({ ...formData, businessNameHi: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Office / Warehouse Phone</label>
                  <input
                    type="text"
                    value={formData.businessPhone || ''}
                    onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={formData.businessEmail || ''}
                    onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white"
                  />
                </div>
              </div>

              <div className="mt-3">
                <label className="block font-semibold text-slate-300 mb-1">Registered Godown Address</label>
                <textarea
                  rows={2}
                  value={formData.businessAddress || ''}
                  onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white resize-none"
                />
              </div>
            </div>

            {/* Warehouse & Credit Thresholds */}
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
                Operational Policies & Limits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Default Credit Period (Days)
                  </label>
                  <input
                    type="number"
                    min="7"
                    max="180"
                    value={formData.defaultCreditPeriodDays || 30}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        defaultCreditPeriodDays: parseInt(e.target.value) || 30,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Default credit repayment window for new clients
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">
                    Low Stock Threshold (Sets)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formData.lowStockThreshold || 10}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        lowStockThreshold: parseInt(e.target.value) || 10,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Triggers warning banner on warehouse stock view
                  </span>
                </div>
              </div>
            </div>

            {/* Currency settings */}
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">
                Monetary Units
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Base Currency</label>
                  <input
                    type="text"
                    disabled
                    value="INR (Indian Rupee)"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-slate-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Symbol</label>
                  <input
                    type="text"
                    disabled
                    value="₹"
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-slate-400 font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="submit"
                disabled={updateSettingsMutation.isPending}
                className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg transition-all"
              >
                {updateSettingsMutation.isPending ? 'Saving Policies...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
