import apiClient from './apiClient.js';

export const authService = {
  registerStudent: (payload) => apiClient.post('/auth/register/student', payload),
  registerLibrarian: (payload) => apiClient.post('/auth/register/librarian', payload),
  loginStudent: (credentials) => apiClient.post('/auth/login/student', credentials),
  loginLibrarian: (credentials) => apiClient.post('/auth/login/librarian', credentials),
  login: (credentials) => apiClient.post('/auth/login', credentials),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
  updateMe: (payload) => apiClient.patch('/auth/me', payload),
};
