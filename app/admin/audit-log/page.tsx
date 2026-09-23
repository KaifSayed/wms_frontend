'use client';

import React, { useState } from 'react';
import { useGetAuditLogs } from '../../../hooks/useAdmin';
import { formatDate } from '../../../utils/formatters';

export default function AuditLogViewerPage() {
  const [actionFilter, setActionFilter] = useState('');
  const { data: logs = [], isLoading } = useGetAuditLogs({
    action: actionFilter || undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">System Security & Audit Trail</h1>
          <p className="text-xs text-slate-400 mt-1">
            Immutable chronicle of user logins, dispatches, stock changes, and financial claims.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Filter action (e.g. login, create)..."
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Operator / Role</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Loading audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No audit records logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {formatDate(log.createdAt)}
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-indigo-400">
                      {log.action}
                    </td>

                    <td className="py-3 px-4 text-white font-medium">
                      {log.entity}
                      {log.entityId && (
                        <span className="text-[10px] text-slate-500 font-mono ml-1.5">
                          ({log.entityId})
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-white block font-semibold">{log.userName}</span>
                      <span className="text-[10px] text-slate-400">{log.userRole}</span>
                    </td>

                    <td className="py-3 px-4 font-mono text-slate-400">{log.ipAddress}</td>

                    <td className="py-3 px-4 text-center">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          log.status === 'Success'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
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
