import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface Product {
  _id: string;
  productCode: string;
  name: string;
  type?: string; // '1pes' | '2pes' | '3pes' | custom
  pricePerSet: number;
  wholesalePrice?: number;
  workshop?: string; // 'Karkhana 1', 'Karkhana 2', etc.
  color?: string;
  description?: string;
  quantity?: number;
  initialStock?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdByEmail?: string;
  updatedByEmail?: string;
}

export const useGetProducts = (params?: { search?: string; type?: string }) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/products', { params });
      return data.data as Product[];
    },
  });
};

export const useGetProduct = (id: string) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/products/${id}`);
      return data.data as Product;
    },
    enabled: !!id,
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productData: any) => {
      const { data } = await axiosInstance.post('/products', productData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
    },
  });
};

export const useUpdateProduct = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productData: any) => {
      const { data } = await axiosInstance.put(`/products/${id}`, productData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/products/${id}`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
    },
  });
};
