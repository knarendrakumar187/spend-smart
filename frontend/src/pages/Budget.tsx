import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Target, TrendingUp } from 'lucide-react';
import { budgetService, Budget } from '../services/budgetService';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../utils/helpers';

const BudgetPage: React.FC = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [currentMonth] = useState(getCurrentMonthYear());
  const [formData, setFormData] = useState({
    category: '',
    amount: ''
  });

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setLoading(true);
      const data = await budgetService.getBudgets(currentMonth);
      setBudgets(data);
    } catch (error) {
      console.error('Error loading budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const budgetData = {
        category: formData.category,
        amount: parseFloat(formData.amount),
        monthYear: currentMonth
      };

      console.log('Submitting budget data:', budgetData);

      if (editingBudget) {
        await budgetService.updateBudget(editingBudget.id!, budgetData);
      } else {
        await budgetService.setBudget(budgetData);
      }

      resetForm();
      loadBudgets();
    } catch (error) {
      console.error('Error saving budget:', error);
      alert('Error saving budget: ' + error.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      try {
        await budgetService.deleteBudget(id);
        loadBudgets();
      } catch (error) {
        console.error('Error deleting budget:', error);
      }
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingBudget(budget);
    setFormData({
      category: budget.category,
      amount: budget.amount.toString()
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      category: '',
      amount: ''
    });
    setEditingBudget(null);
    setShowForm(false);
  };

  const getAvailableCategories = () => {
    const usedCategories = budgets.map(budget => budget.category);
    return EXPENSE_CATEGORIES.filter(category => !usedCategories.includes(category));
  };

  const handleAutoCreateBudgets = async () => {
    if (window.confirm('This will create budgets based on your expenses from this month. Are you sure?')) {
      try {
        setLoading(true);
        const createdBudgets = await budgetService.createBudgetsFromExpenses(currentMonth);
        const count = Object.keys(createdBudgets).length;
        if (count > 0) {
          alert(`Created ${count} budget(s) based on your expenses!`);
          loadBudgets();
        } else {
          alert('No new budgets created. You may already have budgets for all expense categories.');
        }
      } catch (error) {
        console.error('Error creating budgets from expenses:', error);
        alert('Error creating budgets from expenses. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Budget Management</h1>
          <p className="text-gray-600">Set and manage your monthly budgets for {getMonthName(currentMonth)}</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleAutoCreateBudgets}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            disabled={loading}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Auto-Create from Expenses</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            disabled={getAvailableCategories().length === 0}
          >
            <Plus className="w-4 h-4" />
            <span>Add Budget</span>
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {editingBudget ? 'Edit Budget' : 'Add New Budget'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={!!editingBudget}
                >
                  <option value="">Select category</option>
                  {editingBudget ? (
                    <option value={editingBudget.category}>{editingBudget.category}</option>
                  ) : (
                    getAvailableCategories().map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Budget Amount (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter budget amount"
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                {editingBudget ? 'Update' : 'Add'} Budget
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Budget List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Target className="w-5 h-5 mr-2 text-blue-600" />
            Monthly Budgets
          </h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : budgets.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No budgets set. Add your first budget!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {budgets.map((budget) => (
                <div key={budget.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900">{budget.category}</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(budget)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(budget.id!)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-2">
                    {formatCurrency(budget.amount)}
                  </div>
                  <div className="text-sm text-gray-600">
                    Monthly budget limit
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {getAvailableCategories().length === 0 && budgets.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-800">
                You have set budgets for all available categories. You can edit existing budgets or delete them to add new ones.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetPage;