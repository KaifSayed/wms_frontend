'use client';

import React, { useState, useEffect } from 'react';
import { useGetSettings, useUpdateSettings, SystemSettings } from '../../../hooks/useAdmin';
import { useTranslation } from '../../../hooks/useTranslation';

export default function SystemSettingsPage() {
  const { t } = useTranslation();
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
        <h1 className="text-2xl font-bold tracking-tight text-[var(--clr-text-primary)]">{t('admin.settings.title')}</h1>
        <p className="text-sm text-[var(--clr-text-secondary)] mt-1">
          {t('admin.settings.subtitle')}
        </p>
      </div>

      <div className="bg-[var(--clr-bg-card)] rounded-2xl p-6 border border-[var(--clr-border)] shadow-sm">
        {isLoading ? (
          <div className="py-12 text-center text-[var(--clr-text-muted)] text-sm">{t('admin.settings.loading')}</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Business Identity */}
            <div>
              <h3 className="text-sm font-bold text-[var(--clr-accent)] uppercase tracking-wider mb-4">
                {t('admin.settings.identity')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="form-group">
                  <label className="form-label">
                    {t('admin.settings.companyEn')}
                  </label>
                  <input
                    type="text"
                    value={formData.businessName || ''}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    {t('admin.settings.companyHi')}
                  </label>
                  <input
                    type="text"
                    value={formData.businessNameHi || ''}
                    onChange={(e) => setFormData({ ...formData, businessNameHi: e.target.value })}
                    className="input font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                <div className="form-group">
                  <label className="form-label">{t('admin.settings.phone')}</label>
                  <input
                    type="text"
                    value={formData.businessPhone || ''}
                    onChange={(e) => setFormData({ ...formData, businessPhone: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('admin.settings.supportEmail')}</label>
                  <input
                    type="email"
                    value={formData.businessEmail || ''}
                    onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              <div className="form-group mt-5">
                <label className="form-label">{t('admin.settings.address')}</label>
                <textarea
                  rows={2}
                  value={formData.businessAddress || ''}
                  onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                  className="input resize-none"
                />
              </div>
            </div>

            {/* Warehouse & Credit Thresholds */}
            <div className="pt-6 border-t border-[var(--clr-border)]">
              <h3 className="text-sm font-bold text-[var(--clr-accent)] uppercase tracking-wider mb-4">
                {t('admin.settings.policies')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="form-group">
                  <label className="form-label">
                    {t('admin.settings.creditPeriod')}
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
                    className="input font-mono"
                  />
                  <span className="text-xs text-[var(--clr-text-muted)] mt-1 block">
                    {t('admin.settings.creditHelp')}
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {t('admin.settings.lowStock')}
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
                    className="input font-mono"
                  />
                  <span className="text-xs text-[var(--clr-text-muted)] mt-1 block">
                    {t('admin.settings.lowStockHelp')}
                  </span>
                </div>
              </div>
            </div>

            {/* Currency settings */}
            <div className="pt-6 border-t border-[var(--clr-border)]">
              <h3 className="text-sm font-bold text-[var(--clr-accent)] uppercase tracking-wider mb-4">
                {t('admin.settings.units')}
              </h3>
              <div className="grid grid-cols-2 gap-5">
                <div className="form-group">
                  <label className="form-label">{t('admin.settings.baseCurrency')}</label>
                  <input
                    type="text"
                    disabled
                    value="INR (Indian Rupee)"
                    className="input bg-[var(--clr-bg-base)] text-[var(--clr-text-muted)] font-mono"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('admin.settings.symbol')}</label>
                  <input
                    type="text"
                    disabled
                    value="₹"
                    className="input bg-[var(--clr-bg-base)] text-[var(--clr-text-muted)] font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-[var(--clr-border)]">
              <button
                type="submit"
                disabled={updateSettingsMutation.isPending}
                className="btn btn-primary"
              >
                {updateSettingsMutation.isPending ? t('admin.settings.savingBtn') : t('admin.settings.saveBtn')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
