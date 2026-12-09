import apiClient from './apiClient.js';

export const reservationService = {
  getMyReservations: () => apiClient.get('/reservations/my'),
  createReservation: (bookId) => apiClient.post('/reservations', { bookId }),
  cancelReservation: (id) => apiClient.patch(`/reservations/${id}/cancel`),
  getAllReservations: () => apiClient.get('/reservations'),
  updateStatus: (id, status) => apiClient.patch(`/reservations/${id}`, { status }),
};
