import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export interface CreditRecord {
  _id: string;
  creditCode: string;
  entity: 'Client' | 'Worker' | 'Employee';
  entityRef: string;
  entityName: string;
  creditType: 'Goods Credit' | 'Cash Advance' | 'Payment Deferral';
  amountOrValueApproved: number;
  amountOrValueUsed: number;
  amountRepaid: number;
  balance: number;
  status: 'Active' | 'Closed' | 'Overdue' | 'Defaulted';
  dueDate?: string;
  notes?: string;
  createdAt: string;
}

export interface EligibilityResult {
  score: number;
  band: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Blocked';
  recommendation: string;
  maxRecommendedCredit: number;
  components: {
    paymentHistory: number;
    outstandingRatio: number;
    tenure: number;
    overdueCount: number;
  };
}

export const useGetCreditRecords = (params?: { entity?: string; status?: string }) => {
  return useQuery({
    queryKey: ['credit-records', params],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/credit', { params });
      return data.data as CreditRecord[];
    },
  });
};

export const useGetCreditRecord = (id: string) => {
  return useQuery({
    queryKey: ['credit-record', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/credit/${id}`);
      return data.data as CreditRecord;
    },
    enabled: !!id,
  });
};

export const useComputeEligibility = (entityId: string) => {
  return useQuery({
    queryKey: ['credit-eligibility', entityId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/credit/eligibility/${entityId}`);
      return data.data as EligibilityResult;
    },
    enabled: !!entityId,
  });
};

export const useCreateCreditRecord = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<CreditRecord>) => {
      const { data } = await axiosInstance.post('/credit', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-records'] });
    },
  });
};
