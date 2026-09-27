import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface GoodsReturnItem {
  product: { _id: string; name: string; productCode: string; type?: string } | string;
  quantitySets: number;
}

export interface GoodsReturn {
  _id: string;
  returnNumber: string;
  client: { _id: string; name: string; shopName?: string; phone?: string; clientCode?: string } | any;
  returnedBy?: { _id: string; name: string };
  returnDate: string;
  items: GoodsReturnItem[];
  reason: 'Damage' | 'Leftovers';
  storedIn: 'Retail' | 'Inventory';
  notes?: string;
  createdAt: string;
}

export const useGetGoodsReturns = (search?: string) => {
  return useQuery({
    queryKey: ['goodsReturns', search],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/goodsReturns', { params: { search } });
      return data.data as GoodsReturn[];
    },
  });
};

export const useCreateGoodsReturn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      client: string;
      items: { product: string; quantitySets: number }[];
      reason: 'Damage' | 'Leftovers';
      storedIn: 'Retail' | 'Inventory';
      notes?: string;
    }) => {
      const { data } = await axiosInstance.post('/goodsReturns', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goodsReturns'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};

export const useDeleteGoodsReturn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete(`/goodsReturns/${id}`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goodsReturns'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};

export const useUpdateGoodsReturn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<GoodsReturn> }) => {
      const { data } = await axiosInstance.put(`/goodsReturns/${id}`, payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goodsReturns'] });
      queryClient.invalidateQueries({ queryKey: ['warehouse-stock'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
    },
  });
};
