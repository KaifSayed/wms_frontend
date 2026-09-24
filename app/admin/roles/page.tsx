'use client';

import React, { useState } from 'react';
import { useGetRoles, useUpdateRole } from '../../../hooks/useAdmin';
import { useTranslation } from '../../../hooks/useTranslation';

const PERMISSION_KEYS = [
  { key: 'products-catalogue', label: 'Products Catalogue', category: 'Warehouse' },
  { key: 'warehouse-stock', label: 'Warehouse Stock', category: 'Warehouse' },
  { key: 'dispatches-entry', label: 'Create Dispatches', category: 'Dispatches' },
  { key: 'dispatches-history', label: 'Dispatches History', category: 'Dispatches' },
  { key: 'payments-recording', label: 'Record Payments', category: 'Finance' },
  { key: 'payments-history', label: 'Payment Ledger', category: 'Finance' },
  { key: 'client-directory', label: 'Client Directory', category: 'Clients' },
  { key: 'credit-eligibility', label: 'Credit Scoring', category: 'Finance' },
  { key: 'expense-requests', label: 'Submit Expenses', category: 'Expenses' },
  { key: 'expense-approval', label: 'Approve Expenses', category: 'Expenses' },
  { key: 'financial-reports', label: 'Financial Reports', category: 'Reports' },
  { key: 'executive-dashboard', label: 'Executive Dashboard', category: 'Core' },
  { key: 'user-management', label: 'User Admin', category: 'Admin' },
];

export default function RolesMatrixPage() {
  const { t } = useTranslation();
  const { data: roles = [], isLoading } = useGetRoles();
  const updateRoleMutation = useUpdateRole();

  const [activeRoleName, setActiveRoleName] = useState<string>('Warehouse Manager');
  const [rolePerms, setRolePerms] = useState<Record<string, Record<string, boolean>>>({});

  // Sync initial state
  React.useEffect(() => {
    if (roles.length > 0) {
      const map: Record<string, Record<string, boolean>> = {};
      roles.forEach((r) => {
        map[r.roleName] = { ...(r.permissions || {}) };
      });
      setRolePerms(map);
    }
  }, [roles]);

  const handleToggle = (roleName: string, key: string) => {
    if (roleName === 'System Admin') return; // Cannot downgrade admin

    setRolePerms((prev) => {
      const current = prev[roleName] || {};
      return {
        ...prev,
        [roleName]: {
          ...current,
          [key]: !current[key],
        },
      };
    });
  };

  const handleSave = async (roleName: string) => {
    const permissions = rolePerms[roleName] || {};
    await updateRoleMutation.mutateAsync({ roleName, permissions });
    alert(`Saved permissions for role: ${roleName}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--clr-text-primary)]">{t('admin.roles.title')}</h1>
          <p className="text-sm text-[var(--clr-text-secondary)] mt-1">
            {t('admin.roles.subtitle')}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-[var(--clr-text-muted)]">{t('admin.roles.loading')}</div>
      ) : (
        <div className="bg-[var(--clr-bg-card)] rounded-2xl border border-[var(--clr-border)] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm data-table border-collapse">
              <thead className="bg-[var(--clr-bg-elevated)] text-[var(--clr-text-secondary)] font-semibold uppercase tracking-wider border-b border-[var(--clr-border)]">
                <tr>
                  <th className="py-3.5 px-4 min-w-[200px]">{t('admin.roles.module')}</th>
                  <th className="py-3.5 px-3">{t('admin.roles.category')}</th>
                  {roles.map((r) => (
                    <th key={r._id} className="py-3.5 px-3 text-center min-w-[120px]">
                      <span className="block font-bold text-[var(--clr-text-primary)]">{r.roleName}</span>
                      <span className="text-[10px] text-[var(--clr-text-muted)] font-normal lowercase">
                        {r.isDefault ? t('admin.roles.system') : t('admin.roles.custom')}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--clr-border)] font-sans">
                {PERMISSION_KEYS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-[var(--clr-bg-elevated)] transition-colors">
                    <td className="py-3 px-4 font-medium text-[var(--clr-text-primary)]">{perm.label}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-md bg-[var(--clr-bg-elevated)] border border-[var(--clr-border)] text-xs text-[var(--clr-text-secondary)]">
                        {perm.category}
                      </span>
                    </td>
                    {roles.map((r) => {
                      const isAllowed = rolePerms[r.roleName]?.[perm.key] ?? false;
                      const isSystemAdmin = r.roleName === 'System Admin';

                      return (
                        <td key={r._id} className="py-3 px-3 text-center">
                          <button
                            type="button"
                            disabled={isSystemAdmin}
                            onClick={() => handleToggle(r.roleName, perm.key)}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center font-bold text-xs transition-all ${
                              isAllowed
                                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
                                : 'bg-[var(--clr-bg-elevated)] text-[var(--clr-text-muted)] border border-[var(--clr-border)]'
                            } ${isSystemAdmin ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:scale-105'}`}
                          >
                            {isAllowed ? '✓' : '—'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Save Bar */}
          <div className="p-4 bg-[var(--clr-bg-elevated)] border-t border-[var(--clr-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-[var(--clr-text-secondary)]">
              {t('admin.roles.note')}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {roles
                .filter((r) => r.roleName !== 'System Admin')
                .map((r) => (
                  <button
                    key={r._id}
                    onClick={() => handleSave(r.roleName)}
                    className="btn btn-primary text-sm px-4 py-2"
                  >
                    {t('admin.roles.save')} {r.roleName}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
