import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Target,
  PieChart,
  Download,
  Plus,
  LogOut,
  Grid3X3,
  IndianRupee
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { expenseService } from '../services/expenseService';
import { formatCurrency } from '../utils/helpers';
import { eventBus, EVENTS } from '../utils/events';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [totalExpenses, setTotalExpenses] = useState(0);

  // Debug user object
  console.log('Current user object:', user);

  useEffect(() => {
    loadTotalExpenses();

    // Listen for expense changes
    const handleExpenseChange = () => loadTotalExpenses();
    eventBus.on(EVENTS.EXPENSE_ADDED, handleExpenseChange);
    eventBus.on(EVENTS.EXPENSE_UPDATED, handleExpenseChange);
    eventBus.on(EVENTS.EXPENSE_DELETED, handleExpenseChange);

    // Refresh total expenses when the page changes or when returning to dashboard
    const handleFocus = () => loadTotalExpenses();
    window.addEventListener('focus', handleFocus);

    return () => {
      eventBus.off(EVENTS.EXPENSE_ADDED, handleExpenseChange);
      eventBus.off(EVENTS.EXPENSE_UPDATED, handleExpenseChange);
      eventBus.off(EVENTS.EXPENSE_DELETED, handleExpenseChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [location.pathname]); // Also refresh when location changes

  const loadTotalExpenses = async () => {
    try {
      const expenses = await expenseService.getExpenses();
      const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
      setTotalExpenses(total);
    } catch (error) {
      console.error('Error loading total expenses:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Grid3X3, current: location.pathname === '/' },
    { name: 'Budget', href: '/budget', icon: Target, current: location.pathname === '/budget' },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, current: location.pathname === '/analytics' },
    { name: 'Export', href: '/export', icon: Download, current: location.pathname === '/export' },
    { name: 'Add Expense', href: '/expenses', icon: Plus, current: location.pathname === '/expenses' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white fixed left-0 top-0 h-full shadow-sm border-r border-gray-200">
        <div className="p-6">
          <div className="flex items-center space-x-3">
            <div className="bg-green-500 rounded-lg p-2">
              <IndianRupee className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">SpendSmart</h1>
          </div>
        </div>

        <nav className="mt-6 px-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center space-x-3 px-4 py-3 text-sm font-medium rounded-lg mb-1 transition-colors ${item.current
                  ? 'bg-green-50 text-green-600 border-r-4 border-green-500'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="bg-blue-100 rounded-full p-2">
                  <div className="h-6 w-6 bg-blue-500 rounded-full"></div>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Welcome back, {user?.username || 'User'}!
                  </h2>
                  <p className="text-sm text-gray-500">
                    {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Expenses</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
