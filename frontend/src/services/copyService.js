import apiClient from './apiClient.js';

export const copyService = {
  getCopies: (params) => apiClient.get('/copies', { params }),
  scanByQr: (qr) => apiClient.get('/copies/scan', { params: { qr } }),
  getQrLabel: (id) => apiClient.get(`/copies/${id}/qr`),
  createCopies: (payload) => apiClient.post('/copies', payload),
  updateCopy: (id, payload) => apiClient.patch(`/copies/${id}`, payload),
  deleteCopy: (id) => apiClient.delete(`/copies/${id}`),
};
