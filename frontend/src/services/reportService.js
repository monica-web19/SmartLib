import apiClient from './apiClient.js';

export const reportService = {
  getDashboard: () => apiClient.get('/reports/dashboard'),
  getOverdue: () => apiClient.get('/reports/overdue'),
  getStudentsActivity: () => apiClient.get('/reports/students'),
};
