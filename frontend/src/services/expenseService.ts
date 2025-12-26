import api from './api';

export interface Expense {
  id?: number;
  amount: number;
  category: string;
  description: string;
  date: string;
  receiptPath?: string;
}

export const expenseService = {
  getExpenses: async (month?: string, year?: string) => {
    const params = new URLSearchParams();
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    
    const response = await api.get(`/expenses?${params}`);
    return response.data;
  },

  addExpense: async (expense: Expense) => {
    const response = await api.post('/expenses', expense);
    return response.data;
  },

  updateExpense: async (id: number, expense: Expense) => {
    const response = await api.put(`/expenses/${id}`, expense);
    return response.data;
  },

  deleteExpense: async (id: number) => {
    await api.delete(`/expenses/${id}`);
  },

  uploadReceipt: async (expenseId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post(`/expenses/${expenseId}/receipt`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  exportToCsv: async (month: string, year: string) => {
    const response = await api.get(`/expenses/export?month=${month}&year=${year}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};