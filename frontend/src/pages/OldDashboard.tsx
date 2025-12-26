import React, { useState, useEffect } from 'react';
import { PlusCircle, TrendingUp, TrendingDown, AlertTriangle, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { analyticsService } from '../services/analyticsService';
import { budgetService } from '../services/budgetService';
import { expenseService } from '../services/expenseService';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../utils/helpers';
import BudgetAlert from '../components/BudgetAlert';

interface DashboardStats {
  totalExpenses: number;
  totalBudget: number;
  categorySpending: Array<{
    category: string;
    amount: number;
    budgetAmount: number;
    percentage: number;
  }>;
  monthlyComparison: {
    currentMonth: number;
    previousMonth: number;
    change: number;
  };
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth] = useState(getCurrentMonthYear());

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [month, year] = currentMonth.split('-');
      
      const [summary, budgetStatus] = await Promise.all([
        analyticsService.getMonthlySummary(month, year),
        budgetService.getBudgetStatus(currentMonth)
      ]);

      // Calculate monthly comparison
      const previousMonth = new Date();
      previousMonth.setMonth(previousMonth.getMonth() - 1);
      const prevMonthStr = previousMonth.toISOString().slice(0, 7);
      
      const prevSummary = await analyticsService.getMonthlySummary(
        prevMonthStr.split('-')[1], 
        prevMonthStr.split('-')[0]
      );

      const change = summary.totalExpenses - prevSummary.totalExpenses;
      
      setStats({
        totalExpenses: summary.totalExpenses,
        totalBudget: budgetStatus.totalBudget,
        categorySpending: budgetStatus.categories,
        monthlyComparison: {
          currentMonth: summary.totalExpenses,
          previousMonth: prevSummary.totalExpenses,
          change: change
        }
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async () => {
    try {
      const [month, year] = currentMonth.split('-');
      const blob = await expenseService.exportToCsv(month, year);
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expenses-${currentMonth}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const getAlerts = () => {
    if (!stats) return [];
    
    return stats.categorySpending.filter(category => category.percentage >= 80);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const alerts = getAlerts();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex space-x-3">
          <button
            onClick={downloadReport}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <Link
            to="/expenses"
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Expense</span>
          </Link>
        </div>
      </div>

      <p className="text-gray-600">Overview for {getMonthName(currentMonth)}</p>

      {/* Budget Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
            Budget Alerts
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {alerts.map((alert, index) => (
              <BudgetAlert
                key={index}
                category={alert.category}
                budgetAmount={alert.budgetAmount}
                spentAmount={alert.amount}
                percentage={alert.percentage}
              />
            ))}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats?.totalExpenses || 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Budget</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats?.totalBudget || 0)}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Change</p>
              <p className={`text-2xl font-bold ${
                (stats?.monthlyComparison.change || 0) >= 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {stats?.monthlyComparison.change ? (
                  stats.monthlyComparison.change >= 0 ? '+' : ''
                ) : ''}
                {formatCurrency(Math.abs(stats?.monthlyComparison.change || 0))}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              (stats?.monthlyComparison.change || 0) >= 0 ? 'bg-red-100' : 'bg-green-100'
            }`}>
              {(stats?.monthlyComparison.change || 0) >= 0 ? (
                <TrendingUp className="w-6 h-6 text-red-600" />
              ) : (
                <TrendingDown className="w-6 h-6 text-green-600" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Spending */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Category Spending</h2>
        <div className="space-y-4">
          {stats?.categorySpending.map((category, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">{category.category}</span>
                  <span className="text-sm text-gray-500">
                    {formatCurrency(category.amount)} / {formatCurrency(category.budgetAmount)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      category.percentage >= 100 ? 'bg-red-500' :
                      category.percentage >= 80 ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(category.percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;