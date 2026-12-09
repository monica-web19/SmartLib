import apiClient from './apiClient.js';

export const bookService = {
  getBooks: (params) => apiClient.get('/books', { params }),
  getBookById: (id) => apiClient.get(`/books/${id}`),
  createBook: (payload) => apiClient.post('/books', payload),
  updateBook: (id, payload) => apiClient.patch(`/books/${id}`, payload),
  deleteBook: (id) => apiClient.delete(`/books/${id}`),
  addCopies: (bookId, payload) => apiClient.post(`/books/${bookId}/copies`, payload),
};
