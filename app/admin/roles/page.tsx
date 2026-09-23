'use client';

import React, { useState } from 'react';
import { useGetRoles, useUpdateRole } from '../../../hooks/useAdmin';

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
          <h1 className="text-2xl font-black tracking-tight text-white">Role Permission Matrix</h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure granular access permissions across workspaces and modules.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-slate-500">Loading role permissions...</div>
      ) : (
        <div className="bg-slate-900/80 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950 text-slate-300 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 min-w-[200px]">Permission Module</th>
                  <th className="py-3.5 px-3">Category</th>
                  {roles.map((r) => (
                    <th key={r._id} className="py-3.5 px-3 text-center min-w-[120px]">
                      <span className="block font-bold text-white">{r.roleName}</span>
                      <span className="text-[10px] text-slate-500 font-normal lowercase">
                        {r.isDefault ? 'system' : 'custom'}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {PERMISSION_KEYS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-white">{perm.label}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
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
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-950 text-slate-600 border border-slate-800'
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
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Note: System Admin role retains irrevocable system-wide authority.
            </span>
            <div className="flex items-center gap-2">
              {roles
                .filter((r) => r.roleName !== 'System Admin')
                .map((r) => (
                  <button
                    key={r._id}
                    onClick={() => handleSave(r.roleName)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow transition-colors"
                  >
                    Save {r.roleName}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
