'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/useAuthStore';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  'System Admin':      '/admin/dashboard',
  'Warehouse Manager': '/admin/dashboard',
  'Shop Manager':      '/admin/dashboard',
  Accountant:          '/admin/dashboard',
  Viewer:              '/admin/dashboard',
};

/**
 * Root page — redirects authenticated users to their role dashboard,
 * unauthenticated users to /login
 */
export default function RootPage() {
  const router = useRouter();
  const { token, user } = useAuthStore();

  useEffect(() => {
    if (!token || !user) {
      router.replace('/login');
    } else {
      const destination = ROLE_DASHBOARD_MAP[user.role] || '/dashboard';
      router.replace(destination);
    }
  }, [token, user, router]);

  return (
    <div
      style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '12px', color: 'var(--clr-text-muted)',
      }}
    >
      <div className="spinner" />
      <div style={{ fontSize: '0.875rem' }}>Loading WMS…</div>
    </div>
  );
}
