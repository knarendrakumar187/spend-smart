import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { expenseService, Expense } from '../services/expenseService';
import { budgetService } from '../services/budgetService';
import { formatCurrency, getCurrentMonthYear, formatDate } from '../utils/helpers';
import { eventBus, EVENTS } from '../utils/events';
import { getCategoryIcon, getCategoryColor } from '../utils/categoryIcons';
import BudgetAlerts from '../components/BudgetAlerts';
import {
  IndianRupee,
  Target,
  TrendingUp,
  PieChart as PieChartIcon,
  Plus,
  Edit,
  Trash2,
  Calendar,
  AlertTriangle,
  X
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgetStatus, setBudgetStatus] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    totalBudget: 0,
    remainingBudget: 0,
    categoriesCount: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [expensesData, budgetStatusData] = await Promise.all([
        expenseService.getExpenses(),
        budgetService.getBudgetStatus(getCurrentMonthYear()).catch(() => ({}))
      ]);

      setExpenses(expensesData);
      setBudgetStatus(budgetStatusData);

      // Calculate stats
      const total = expensesData.reduce((sum, expense) => sum + expense.amount, 0);
      const categoriesSet = new Set(expensesData.map(expense => expense.category));
      const totalBudget = Object.values(budgetStatusData).reduce((sum: number, budget: any) => sum + (budget?.budget || 0), 0);

      setStats({
        totalExpenses: total,
        totalBudget,
        remainingBudget: totalBudget - total,
        categoriesCount: categoriesSet.size
      });

      // Calculate budget alerts
      const alerts: any[] = [];
      Object.keys(budgetStatusData).forEach(category => {
        const budgetData = budgetStatusData[category];
        if (budgetData && budgetData.spent >= budgetData.budget) {
          const percentage = ((budgetData.spent / budgetData.budget) * 100).toFixed(1);
          alerts.push({
            category,
            spent: budgetData.spent,
            budget: budgetData.budget,
            percentage: parseFloat(percentage)
          });
        }
      });
      setBudgetAlerts(alerts);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = () => {
    navigate('/expenses');
  };

  const handleEditExpense = (expense: Expense) => {
    // Navigate to expenses page with edit mode
    navigate('/expenses', { state: { editExpense: expense } });
  };

  const handleDeleteExpense = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await expenseService.deleteExpense(id);
        loadData(); // Reload data
        eventBus.emit(EVENTS.EXPENSE_DELETED); // Notify other components
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const StatCard = ({ title, amount, icon: Icon, color }: any) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(amount)}</p>
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Monthly Expenses"
          amount={stats.totalExpenses}
          icon={IndianRupee}
          color="bg-blue-500"
        />
        <StatCard
          title="Monthly Budget"
          amount={stats.totalBudget}
          icon={Target}
          color="bg-green-500"
        />
        <StatCard
          title="Remaining Budget"
          amount={stats.remainingBudget}
          icon={TrendingUp}
          color="bg-purple-500"
        />
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.categoriesCount}</p>
            </div>
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-orange-500">
              <PieChartIcon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Proactive Budget Alerts */}
      <BudgetAlerts onDismiss={(category) => console.log(`Dismissed alert for ${category}`)} />

      {/* Recent Expenses */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Recent Expenses</h3>
            <button
              onClick={handleAddExpense}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Expense</span>
            </button>
          </div>

          {expenses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No expenses found.</p>
              <p className="text-gray-400 text-sm mt-1">Add your first expense to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.slice(0, 5).map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(expense.category)}`}>
                      <span className="text-lg">{getCategoryIcon(expense.category)}</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">{expense.category}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(expense.category)}`}>
                          {expense.category}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1 mt-1">
                        <Calendar className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{formatDate(expense.date)}</span>
                      </div>
                      {expense.description && (
                        <p className="text-sm text-gray-600 mt-1">{expense.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-bold text-gray-900">{formatCurrency(expense.amount)}</span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleEditExpense(expense)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit expense"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(expense.id!)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Delete expense"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {expenses.length > 5 && (
                <div className="text-center pt-4">
                  <button
                    onClick={() => navigate('/expenses')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View all expenses →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
