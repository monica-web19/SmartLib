import apiClient from './apiClient.js';

export const adminService = {
  getPendingLibrarians: () => apiClient.get('/admin/librarians/pending'),
  getLibrarians: (params) => apiClient.get('/admin/librarians', { params }),
  updateLibrarianStatus: (id, status) =>
    apiClient.patch(`/admin/librarians/${id}/status`, { status }),
};
