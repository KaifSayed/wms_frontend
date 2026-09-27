import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';
import { Product } from './useProducts';
import { Client } from './useClients';

export interface DispatchItem {
  _id?: string;
  product: Product | string;
  quantitySets: number;
  pricePerSet: number;
  totalAmount: number;
}

export interface Dispatch {
  _id: string;
  dispatchNumber: string;
  client: Client;
  dispatchedBy?: { _id: string; name: string; employeeCode?: string };
  dispatchDate: string;
  items: DispatchItem[];
  totalAmount: number;
  paymentType: 'Credit' | 'Advance' | 'Partial' | 'Cash';
  amountPaid: number;
  amountOutstanding: number;
  status: 'Pending' | 'Partial' | 'Paid' | 'Overdue';
  notes?: string;
  createdAt: string;
}

export const useGetDispatches = (params?: { status?: string; client?: string; search?: string }) => {
  return useQuery({
    queryKey: ['dispatches', params],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/dispatches', { params });
      return data.data as Dispatch[];
    },
  });
};

export const useGetDispatch = (id: string) => {
  return useQuery({
    queryKey: ['dispatch', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/dispatches/${id}`);
      return data.data as Dispatch;
    },
    enabled: !!id,
  });
};

export const useCreateDispatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      client: string;
      items: { product: string; quantitySets: number; pricePerSet: number; totalAmount: number }[];
      paymentType: string;
      notes?: string;
    }) => {
      const { data } = await axiosInstance.post('/dispatches', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};

export const useUpdateDispatchStatus = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (status: string) => {
      const { data } = await axiosInstance.put(`/dispatches/${id}`, { status });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['dispatch', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};

export const useUpdateDispatch = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Dispatch>) => {
      const { data } = await axiosInstance.put(`/dispatches/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['dispatch', id] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};

export const useDeleteDispatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/dispatches/${id}`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};
