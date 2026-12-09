import apiClient from './apiClient.js';

export const studentService = {
  getStudents: (params) => apiClient.get('/students', { params }),
  getStudentDetails: (idOrCode) => apiClient.get(`/students/${encodeURIComponent(idOrCode)}`),
  getStudentHistory: (id) => apiClient.get(`/students/${id}/history`),
  getStudentActive: (id) => apiClient.get(`/students/${id}/active`),
  createStudent: (payload) => apiClient.post('/students', payload),
  updateStudent: (id, payload) => apiClient.patch(`/students/${id}`, payload),
};
