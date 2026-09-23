import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface UserItem {
  _id: string;
  name: string;
  nameHi?: string;
  email: string;
  phone?: string;
  role: 'System Admin' | 'Warehouse Manager' | 'Shop Manager' | 'Accountant' | 'Viewer';
  employeeCode?: string;
  isActive: boolean;
  createdAt: string;
}

export interface RoleItem {
  _id: string;
  roleName: string;
  description?: string;
  isDefault: boolean;
  permissions: Record<string, boolean>;
}

export interface AuditLogItem {
  _id: string;
  action: string;
  entity: string;
  entityId?: string;
  userName: string;
  userRole: string;
  ipAddress: string;
  details?: any;
  status: 'Success' | 'Failed';
  createdAt: string;
}

export interface SystemSettings {
  _id?: string;
  businessName: string;
  businessNameHi: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  defaultCreditPeriodDays: number;
  lowStockThreshold: number;
  currency: string;
  currencySymbol: string;
  enableEmailAlerts: boolean;
  enableWhatsappReceipts: boolean;
}

// Users
export const useGetUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/users');
      return data.data as UserItem[];
    },
  });
};

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<UserItem> & { password?: string }) => {
      const { data } = await axiosInstance.post('/users', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

export const useUpdateUser = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<UserItem>) => {
      const { data } = await axiosInstance.put(`/users/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

// Roles
export const useGetRoles = () => {
  return useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/roles');
      return data.data as RoleItem[];
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { roleName: string; permissions: Record<string, boolean> }) => {
      const { data } = await axiosInstance.put('/roles', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
    },
  });
};

// Audit Log
export const useGetAuditLogs = (params?: { action?: string; entity?: string }) => {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/audit-logs', { params });
      return data.data as AuditLogItem[];
    },
  });
};

// Settings
export const useGetSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/settings');
      return data.data as SystemSettings;
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<SystemSettings>) => {
      const { data } = await axiosInstance.put('/settings', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });
};
