import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';
import { Client } from './useClients';
import { Dispatch } from './useDispatches';

export interface Payment {
  _id: string;
  paymentNumber: string;
  client: Client;
  dispatch?: Dispatch;
  amount: number;
  paymentMethod: 'Cash' | 'Bank Transfer' | 'UPI' | 'Cheque';
  referenceNumber?: string;
  paymentDate: string;
  receivedBy?: { _id: string; name: string };
  notes?: string;
  createdAt: string;
}

export const useGetPayments = (params?: { client?: string; paymentMethod?: string }) => {
  return useQuery({
    queryKey: ['payments', params],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/payments', { params });
      return data.data as Payment[];
    },
  });
};

export const useGetPayment = (id: string) => {
  return useQuery({
    queryKey: ['payment', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/payments/${id}`);
      return data.data as Payment;
    },
    enabled: !!id,
  });
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      client: string;
      dispatch?: string;
      amount: number;
      paymentMethod: string;
      referenceNumber?: string;
      notes?: string;
    }) => {
      const { data } = await axiosInstance.post('/payments', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};
