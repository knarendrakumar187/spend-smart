import api from './api';

export interface Budget {
  id?: number;
  category: string;
  amount: number;
  monthYear: string;
}

export const budgetService = {
  getBudgets: async (monthYear: string) => {
    const response = await api.get(`/budgets?monthYear=${monthYear}`);
    return response.data;
  },

  setBudget: async (budget: Budget) => {
    const response = await api.post('/budgets', budget);
    return response.data;
  },

  updateBudget: async (id: number, budget: Budget) => {
    const response = await api.put(`/budgets/${id}`, budget);
    return response.data;
  },

  deleteBudget: async (id: number) => {
    await api.delete(`/budgets/${id}`);
  },

  getBudgetStatus: async (monthYear: string) => {
    const response = await api.get(`/budgets/status?monthYear=${monthYear}`);
    return response.data;
  },

  createBudgetsFromExpenses: async (monthYear: string) => {
    const response = await api.post(`/budgets/auto-create?monthYear=${monthYear}`);
    return response.data;
  }
};