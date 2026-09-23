import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface Product {
  _id: string;
  productCode: string;
  name: string;
  nameHi?: string;
  description?: string;
  category: string;
  pieceType: '1-piece' | '2-piece' | '3-piece';
  piecesPerSet: number;
  pieceBreakdown?: string[];
  wholesalePrice: number;
  retailPrice: number;
  color?: string;
  size?: string;
  season?: string;
  batchNumber?: string;
  images?: string[];
  isActive: boolean;
  createdAt?: string;
}

export const useGetProducts = (params?: { category?: string; season?: string; search?: string }) => {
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
    mutationFn: async (productData: Partial<Product>) => {
      const { data } = await axiosInstance.post('/products', productData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useUpdateProduct = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productData: Partial<Product>) => {
      const { data } = await axiosInstance.put(`/products/${id}`, productData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
    },
  });
};
