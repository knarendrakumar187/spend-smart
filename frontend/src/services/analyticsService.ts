import api from './api';

export const analyticsService = {
  getMonthlySummary: async (month: string, year: string) => {
    console.log('getMonthlySummary called with:', { month, year });
    try {
      const response = await api.get(`/analytics/monthly-summary?month=${month}&year=${year}`);
      console.log('getMonthlySummary response:', response.data);
      return response.data;
    } catch (error) {
      console.error('getMonthlySummary error:', error);
      return { totalExpenses: 0, transactionCount: 0 };
    }
  },

  getCategoryBreakdown: async (month: string, year: string) => {
    console.log('getCategoryBreakdown called with:', { month, year });
    try {
      const response = await api.get(`/analytics/category-breakdown?month=${month}&year=${year}`);
      console.log('getCategoryBreakdown response:', response.data);
      return response.data;
    } catch (error) {
      console.error('getCategoryBreakdown error:', error);
      return [];
    }
  },

  getMonthlyTrends: async (months: number = 12) => {
    console.log('getMonthlyTrends called with months:', months);
    try {
      const response = await api.get(`/analytics/monthly-trends?months=${months}`);
      console.log('getMonthlyTrends response:', response.data);
      return response.data;
    } catch (error) {
      console.error('getMonthlyTrends error:', error);
      return [];
    }
  },

  getExpenseComparison: async (currentMonth: string, previousMonth: string) => {
    console.log('getExpenseComparison called with:', { currentMonth, previousMonth });
    const response = await api.get(`/analytics/comparison?current=${currentMonth}&previous=${previousMonth}`);
    console.log('getExpenseComparison response:', response.data);
    return response.data;
  }
};