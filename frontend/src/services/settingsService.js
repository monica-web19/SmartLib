import apiClient from './apiClient.js';

export const settingsService = {
  getSettings: () => apiClient.get('/settings'),
  updateSettings: (payload) => apiClient.patch('/settings', payload),
};
