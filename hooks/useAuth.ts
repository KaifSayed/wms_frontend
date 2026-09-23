import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/useAuthStore';
import { usePermissionStore } from '../store/usePermissionStore';
import axiosInstance from '../lib/axiosInstance';

const ROLE_DASHBOARD_MAP: Record<string, string> = {
  'System Admin': '/admin/dashboard',
  'Warehouse Manager': '/warehouse/dashboard',
  'Shop Manager': '/shop/dashboard',
  Accountant: '/accounts/dashboard',
  Viewer: '/dashboard',
};

interface LoginPayload {
  email: string;
  password: string;
}

/** useLogin — POST /auth/login → store token + user + permissions → redirect */
export const useLogin = () => {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const { setPermissions } = usePermissionStore();

  return useMutation({
    mutationFn: async ({ email, password }: LoginPayload) => {
      const { data } = await axiosInstance.post('/auth/login', { email, password });
      return data.data as { token: string; user: { _id: string; name: string; email: string; role: string; employeeCode?: string } };
    },
    onSuccess: async (loginData) => {
      const { token, user } = loginData;
      setAuth(token, user);

      try {
        const permRes = await axiosInstance.get('/roles/my-permissions', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const rawPerms = permRes.data?.data?.permissions;
        if (rawPerms && typeof rawPerms === 'object') {
          const perms: Record<string, boolean> = {};
          for (const [k, v] of Object.entries(rawPerms)) {
            perms[k] = Boolean(v);
          }
          setPermissions(perms);
        }
      } catch {
        // Permissions unavailable — proceed anyway
      }

      const destination = ROLE_DASHBOARD_MAP[user.role] || '/dashboard';
      router.push(destination);
    },
  });
};

/** useLogout — clears auth state and redirects to /login */
export const useLogout = () => {
  const router = useRouter();
  const { logout } = useAuthStore();

  return () => {
    logout();
    router.push('/login');
  };
};

/** useChangePassword — POST /auth/change-password */
export const useChangePassword = () => {
  return useMutation({
    mutationFn: async ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) => {
      const { data } = await axiosInstance.post('/auth/change-password', { currentPassword, newPassword });
      return data;
    },
  });
};
