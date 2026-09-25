import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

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
