'use client';

import React, { useState } from 'react';
import { useGetUsers, useCreateUser, useUpdateUser, UserItem } from '../../../hooks/useAdmin';
import { formatDate } from '../../../utils/formatters';
import { useTranslation } from '../../../hooks/useTranslation';

const ROLES = [
  'System Admin',
  'Warehouse Manager',
  'Shop Manager',
  'Accountant',
  'Viewer',
] as const;

export default function UsersManagementPage() {
  const { t } = useTranslation();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    nameHi: '',
    email: '',
    password: '',
    phone: '',
    role: 'Warehouse Manager' as (typeof ROLES)[number],
  });

  const { data: users = [], isLoading } = useGetUsers();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createUserMutation.mutateAsync(newUser);
    setIsAddModalOpen(false);
    setNewUser({
      name: '',
      nameHi: '',
      email: '',
      password: '',
      phone: '',
      role: 'Warehouse Manager',
    });
  };

  const handleToggleActive = async (user: UserItem) => {
    const updateMut = updateUserMutation;
    // We can directly call axiosInstance or mutate
    try {
      await fetch(`http://localhost:5001/api/v1/users/${user._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      window.location.reload();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--clr-text-primary)]">{t('admin.users.title')}</h1>
          <p className="text-sm text-[var(--clr-text-secondary)] mt-1">
            {t('admin.users.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="btn btn-primary inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <span>👤</span> + {t('admin.users.addStaff')}
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-[var(--clr-bg-card)] rounded-2xl border border-[var(--clr-border)] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm data-table">
            <thead className="bg-[var(--clr-bg-elevated)] text-[var(--clr-text-secondary)] font-semibold uppercase tracking-wider border-b border-[var(--clr-border)]">
              <tr>
                <th className="py-3.5 px-4">{t('admin.users.employeeCode')}</th>
                <th className="py-3.5 px-4">{t('admin.users.userName')}</th>
                <th className="py-3.5 px-4">{t('admin.users.email')}</th>
                <th className="py-3.5 px-4">{t('admin.users.phone')}</th>
                <th className="py-3.5 px-4">{t('admin.users.role')}</th>
                <th className="py-3.5 px-4 text-center">{t('admin.users.status')}</th>
                <th className="py-3.5 px-4">{t('admin.users.joinedDate')}</th>
                <th className="py-3.5 px-4 text-right">{t('admin.users.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--clr-border)] font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[var(--clr-text-muted)]">
                    {t('admin.users.loading')}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[var(--clr-text-muted)]">
                    {t('admin.users.noUsers')}
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-[var(--clr-bg-elevated)] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-medium text-[var(--clr-accent)]">
                      {u.employeeCode || 'WMS-EMP'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[var(--clr-text-primary)] block">{u.name}</span>
                      {u.nameHi && <span className="text-xs text-[var(--clr-text-muted)]">{u.nameHi}</span>}
                    </td>

                    <td className="py-3.5 px-4 text-[var(--clr-text-secondary)] font-mono text-sm">{u.email}</td>

                    <td className="py-3.5 px-4 text-[var(--clr-text-secondary)]">{u.phone || '—'}</td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          u.isActive
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
                        }`}
                      >
                        {u.isActive ? t('admin.users.active') : t('admin.users.inactive')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-[var(--clr-text-secondary)] font-mono text-sm">
                      {formatDate(u.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleActive(u)}
                        className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
                          u.isActive
                            ? 'text-rose-600 bg-rose-500/10 border-rose-500/20 hover:bg-rose-500 hover:text-white'
                            : 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'
                        }`}
                      >
                        {u.isActive ? t('admin.users.deactivate') : t('admin.users.activate')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-[var(--clr-bg-card)] border border-[var(--clr-border)] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--clr-border)]">
              <h3 className="text-lg font-bold text-[var(--clr-text-primary)]">{t('admin.users.createTitle')}</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-[var(--clr-text-secondary)] hover:text-[var(--clr-text-primary)] p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="form-group">
                <label className="form-label">{t('admin.users.fullName')}</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mukesh Sharma"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('admin.users.emailAddress')}</label>
                <input
                  type="email"
                  required
                  placeholder="mukesh@wms.com"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('admin.users.tempPassword')}</label>
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="input font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label className="form-label">{t('admin.users.phone')}</label>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('admin.users.role')} *</label>
                  <select
                    value={newUser.role}
                    onChange={(e) =>
                      setNewUser({ ...newUser, role: e.target.value as (typeof ROLES)[number] })
                    }
                    className="input"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--clr-border)] mt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="btn bg-[var(--clr-bg-elevated)] border border-[var(--clr-border)] text-[var(--clr-text-secondary)] hover:text-[var(--clr-text-primary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={createUserMutation.isPending}
                  className="btn btn-primary"
                >
                  {createUserMutation.isPending ? t('admin.users.creatingBtn') : t('admin.users.createBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
