import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Pie, Line } from 'react-chartjs-2';
import { analyticsService } from '../services/analyticsService';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { CalendarIcon, UserIcon, ArrowLeftOnRectangleIcon } from '@heroicons/react/24/outline';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  ChartDataLabels
);

interface AnalyticsData {
  categoryBreakdown: Array<{
    category: string;
    amount: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    amount: number;
  }>;
  totalExpenses: number;
}

const StandaloneAnalytics: React.FC = () => {
  const { user, logout } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthYear());

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedMonth]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const [month, year] = selectedMonth.split('-');

      const [categoryBreakdown, monthlyTrends, summary] = await Promise.all([
        analyticsService.getCategoryBreakdown(month, year),
        analyticsService.getMonthlyTrends(12),
        analyticsService.getMonthlySummary(month, year)
      ]);

      setAnalyticsData({
        categoryBreakdown: categoryBreakdown || [],
        monthlyTrends: monthlyTrends || [],
        totalExpenses: summary?.totalExpenses || 0
      });
    } catch (error) {
      console.error('Error loading analytics data:', error);
      setAnalyticsData({
        categoryBreakdown: [],
        monthlyTrends: [],
        totalExpenses: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const categoryColors = {
    'Transport': '#3B82F6',
    'Education': '#F59E0B',
    'Health': '#10B981',
    'Shopping': '#EC4899',
    'Food': '#EF4444',
    'Entertainment': '#8B5CF6',
    'Bills': '#6B7280',
    'Other': '#84CC16'
  };

  const getPieChartData = () => {
    if (!analyticsData?.categoryBreakdown || analyticsData.categoryBreakdown.length === 0) {
      return null;
    }

    const colors = analyticsData.categoryBreakdown.map(item => 
      categoryColors[item.category as keyof typeof categoryColors] || '#6B7280'
    );

    return {
      labels: analyticsData.categoryBreakdown.map(item => item.category),
      datasets: [
        {
          data: analyticsData.categoryBreakdown.map(item => item.amount),
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 2,
        },
      ],
    };
  };

  const getLineChartData = () => {
    if (!analyticsData?.monthlyTrends || analyticsData.monthlyTrends.length === 0) {
      return null;
    }

    const sortedTrends = [...analyticsData.monthlyTrends].sort((a, b) => a.month.localeCompare(b.month));

    return {
      labels: sortedTrends.map(item => {
        const [year, month] = item.month.split('-');
        return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { 
          month: 'short', 
          year: 'numeric' 
        });
      }),
      datasets: [
        {
          label: 'Monthly Expenses',
          data: sortedTrends.map(item => item.amount),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#3B82F6',
          pointRadius: 6,
          pointHoverRadius: 8,
        },
      ],
    };
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(0);
            return `${context.label}: ${formatCurrency(context.parsed)} (${percentage}%)`;
          }
        }
      },
      datalabels: {
        display: true,
        anchor: 'end' as const,
        align: 'start' as const,
        offset: 20,
        formatter: (value: number, context: any) => {
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(0);
          return `${context.chart.data.labels[context.dataIndex]} ${percentage}%`;
        },
        color: (context: any) => {
          return context.dataset.backgroundColor[context.dataIndex];
        },
        font: {
          size: 14,
          weight: 'bold' as const
        }
      }
    }
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${formatCurrency(context.parsed.y)}`;
          }
        }
      },
      datalabels: {
        display: false
      }
    },
    scales: {
      x: {
        grid: {
          display: true,
          color: '#F3F4F6',
        },
        ticks: {
          color: '#6B7280',
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: '#F3F4F6',
        },
        ticks: {
          color: '#6B7280',
          callback: function (value: any) {
            return `₹${value}`;
          }
        }
      }
    }
  };

  const getMonthOptions = () => {
    const options = [];
    const currentDate = new Date();

    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthYear = date.toISOString().slice(0, 7);
      options.push({
        value: monthYear,
        label: getMonthName(monthYear)
      });
    }

    return options;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <UserIcon className="h-6 w-6 text-gray-500" />
                <h1 className="text-xl font-semibold text-gray-900">
                  Welcome back, {user?.username || 'User'}!
                </h1>
              </div>
              <div className="flex items-center space-x-2 text-gray-500">
                <CalendarIcon className="h-5 w-5" />
                <span className="text-sm">
                  {getMonthName(selectedMonth)}
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-500">Total Expenses</div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(analyticsData?.totalExpenses || 0)}
                </div>
              </div>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {getMonthOptions().map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50"
              >
                <ArrowLeftOnRectangleIcon className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Charts */}
        <div className="space-y-8">
          {/* Category Breakdown */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-8">Category Breakdown</h2>
            {analyticsData?.categoryBreakdown && analyticsData.categoryBreakdown.length > 0 ? (
              <div className="h-96 flex items-center justify-center">
                <div className="w-96 h-96">
                  <Pie data={getPieChartData()!} options={pieChartOptions} />
                </div>
              </div>
            ) : (
              <div className="h-96 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No category data available</p>
                  <p className="text-sm mt-2">Add some expenses to see breakdown</p>
                </div>
              </div>
            )}
          </div>

          {/* Spending Trends */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-8">Spending Trends</h2>
            {analyticsData?.monthlyTrends && analyticsData.monthlyTrends.length > 0 ? (
              <div className="h-80">
                <Line data={getLineChartData()!} options={lineChartOptions} />
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <p>No spending data available</p>
                  <p className="text-sm mt-2">Add some expenses to see trends</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StandaloneAnalytics;
