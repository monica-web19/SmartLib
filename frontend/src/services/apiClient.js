import axios from 'axios';
import { tokenStorage, userStorage } from '../utils/storage.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.get();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Request timed out. Please check your connection and retry.'));
    }

    if (!error.response) {
      return Promise.reject(
        new Error('Unable to reach SmartLib server. Please ensure the backend is running.')
      );
    }

    if (error.response.status === 401) {
      const path = window.location.pathname;
      const isAuthRoute = path.startsWith('/login') || path.startsWith('/register');
      if (!isAuthRoute) {
        tokenStorage.remove();
        userStorage.remove();
        window.location.href = '/role-select';
      }
    }

    const data = error.response.data;
    const message =
      data?.errors?.[0]?.message ||
      data?.message ||
      `Request failed (${error.response.status})`;

    const err = new Error(message);
    err.status = error.response.status;
    err.errors = data?.errors || null;
    return Promise.reject(err);
  }
);

export default apiClient;
