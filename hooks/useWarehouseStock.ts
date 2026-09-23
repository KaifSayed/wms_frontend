import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';
import { Product } from './useProducts';

export interface WarehouseStockItem {
  _id: string;
  product: Product;
  totalSetsReceived: number;
  totalSetsDispatched: number;
  totalSetsReturned: number;
  currentStock: number;
  reservedStock: number;
  updatedAt: string;
}

export const useGetStock = () => {
  return useQuery({
    queryKey: ['warehouse-stock'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/warehouse/stock');
      return data.data as WarehouseStockItem[];
    },
  });
};

export const useReceiveGoods = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { productId: string; setsReceived: number; notes?: string }) => {
      const { data } = await axiosInstance.post('/warehouse/stock/receive', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
