import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface Client {
  _id: string;
  clientCode: string;
  name: string;
  nameHi?: string;
  shopName?: string;
  phone: string;
  whatsapp?: string;
  address?: string;
  city?: string;
  creditLimit: number;
  creditPeriod: number;
  currentOutstanding: number;
  totalPurchased: number;
  totalPaid: number;
  creditScore: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Blocked';
  isActive: boolean;
  notes?: string;
  createdAt?: string;
}

export const useGetClients = (search?: string) => {
  return useQuery({
    queryKey: ['clients', search],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/clients', { params: { search } });
      return data.data as Client[];
    },
  });
};

export const useGetClient = (id: string) => {
  return useQuery({
    queryKey: ['client', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/clients/${id}`);
      return data.data as Client;
    },
    enabled: !!id,
  });
};

export const useGetClientLedger = (id: string) => {
  return useQuery({
    queryKey: ['client-ledger', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/clients/${id}/ledger`);
      return data.data;
    },
    enabled: !!id,
  });
};

export const useCreateClient = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clientData: Partial<Client>) => {
      const { data } = await axiosInstance.post('/clients', clientData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};

export const useUpdateClient = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clientData: Partial<Client>) => {
      const { data } = await axiosInstance.put(`/clients/${id}`, clientData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['client', id] });
    },
  });
};
