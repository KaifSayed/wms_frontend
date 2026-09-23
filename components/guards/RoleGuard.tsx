'use client';

import { useAuthStore } from '../../store/useAuthStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function RoleGuard({
  children,
  allowedRoles = [],
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) {
  const { user, token } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.push('/login');
    } else if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
      router.push('/dashboard');
    }
  }, [token, user, allowedRoles, router]);

  if (!token || (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role))) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">
        Checking permissions...
      </div>
    );
  }

  return <>{children}</>;
}
