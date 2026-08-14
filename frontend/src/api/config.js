import axios from 'axios';
import useAuthStore from '../store/authStore';

// Adjust baseURL according to your environment (dev vs prod)
export const api = axios.create({
  baseURL: '/api',
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and force logout on frontend if token expired/invalid
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
