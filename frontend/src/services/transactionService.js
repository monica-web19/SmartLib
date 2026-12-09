import apiClient from './apiClient.js';

export const transactionService = {
  issueBook: (payload) => apiClient.post('/transactions/issue', payload),
  returnBook: (payload) => apiClient.post('/transactions/return', payload),
  getTransactions: (params) => apiClient.get('/transactions', { params }),
  getMyBorrowings: () => apiClient.get('/transactions/my'),
  settleFine: (id) => apiClient.patch(`/transactions/${id}/pay-fine`),
};
