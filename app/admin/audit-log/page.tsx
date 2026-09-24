'use client';

import React, { useState } from 'react';
import { useGetAuditLogs } from '../../../hooks/useAdmin';
import { formatDate } from '../../../utils/formatters';
import { useTranslation } from '../../../hooks/useTranslation';

export default function AuditLogViewerPage() {
  const { t } = useTranslation();
  const [actionFilter, setActionFilter] = useState('');
  const { data: logs = [], isLoading } = useGetAuditLogs({
    action: actionFilter || undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--clr-text-primary)]">{t('admin.audit.title')}</h1>
          <p className="text-sm text-[var(--clr-text-secondary)] mt-1">
            {t('admin.audit.subtitle')}
          </p>
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder={t('admin.audit.filterAction')}
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="input"
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[var(--clr-bg-card)] rounded-2xl border border-[var(--clr-border)] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm data-table">
            <thead className="bg-[var(--clr-bg-elevated)] text-[var(--clr-text-secondary)] font-semibold uppercase tracking-wider border-b border-[var(--clr-border)]">
              <tr>
                <th className="py-3 px-4">{t('admin.audit.timestamp')}</th>
                <th className="py-3 px-4">{t('admin.audit.action')}</th>
                <th className="py-3 px-4">{t('admin.audit.entity')}</th>
                <th className="py-3 px-4">{t('admin.audit.operator')}</th>
                <th className="py-3 px-4">{t('admin.audit.ip')}</th>
                <th className="py-3 px-4 text-center">{t('admin.audit.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--clr-border)] font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--clr-text-muted)]">
                    {t('admin.audit.loading')}
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--clr-text-muted)]">
                    {t('admin.audit.noLogs')}
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-[var(--clr-bg-elevated)] transition-colors">
                    <td className="py-3 px-4 font-mono text-[var(--clr-text-secondary)] text-sm">
                      {formatDate(log.createdAt)}
                    </td>

                    <td className="py-3 px-4 font-mono font-medium text-[var(--clr-accent)]">
                      {log.action}
                    </td>

                    <td className="py-3 px-4 text-[var(--clr-text-primary)] font-medium">
                      {log.entity}
                      {log.entityId && (
                        <span className="text-xs text-[var(--clr-text-muted)] font-mono ml-1.5">
                          ({log.entityId})
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-[var(--clr-text-primary)] block font-semibold">{log.userName}</span>
                      <span className="text-xs text-[var(--clr-text-secondary)]">{log.userRole}</span>
                    </td>

                    <td className="py-3 px-4 font-mono text-[var(--clr-text-secondary)]">{log.ipAddress}</td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase ${
                          log.status === 'Success'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
