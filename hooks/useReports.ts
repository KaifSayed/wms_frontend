import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../lib/axiosInstance';

export const useGetDashboardMetrics = () => {
  return useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/dashboard-metrics');
      return data.data;
    },
    refetchInterval: 60000,
  });
};

export const useGetDailyReport = (date?: string) => {
  return useQuery({
    queryKey: ['report-daily', date],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/daily', { params: { date } });
      return data.data;
    },
  });
};

export const useGetWeeklyReport = () => {
  return useQuery({
    queryKey: ['report-weekly'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/weekly');
      return data.data;
    },
  });
};

export const useGetMonthlyReport = () => {
  return useQuery({
    queryKey: ['report-monthly'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/monthly');
      return data.data;
    },
  });
};

export const useGetInventoryReport = () => {
  return useQuery({
    queryKey: ['report-inventory'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/inventory');
      return data.data;
    },
  });
};

export const useGetOutstandingReport = () => {
  return useQuery({
    queryKey: ['report-outstanding'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/outstanding');
      return data.data;
    },
  });
};

export const useGetExpenseSummary = () => {
  return useQuery({
    queryKey: ['report-expenses'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/reports/expenses');
      return data.data;
    },
  });
};
