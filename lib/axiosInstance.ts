import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const DEFAULT_PROD_API_URL = 'https://api-wms-hive.onrender.com/api/v1';
const DEFAULT_DEV_API_URL = 'http://localhost:5001/api/v1';

const resolveApiBaseUrl = () => {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) {
    const isLocalhost =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (process.env.NODE_ENV === 'production' && !isLocalhost) {
      return DEFAULT_PROD_API_URL;
    }
    return DEFAULT_DEV_API_URL;
  }
  const normalized = raw.replace(/\/+$/, '');
  return normalized.endsWith('/api/v1') ? normalized : `${normalized}/api/v1`;
};

const axiosInstance = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      if (!pathname.includes('/login') && !pathname.includes('/forgot-password')) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
