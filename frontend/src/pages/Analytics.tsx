import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { analyticsService } from '../services/analyticsService';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../utils/helpers';
import { CHART_COLORS } from '../utils/constants';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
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

const Analytics: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthYear());

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedMonth]);


  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      const [year, month] = selectedMonth.split('-');

      console.log('Loading analytics data for:', { selectedMonth, month, year });

      const [categoryBreakdown, monthlyTrends, summary] = await Promise.all([
        analyticsService.getCategoryBreakdown(month, year),
        analyticsService.getMonthlyTrends(12),
        analyticsService.getMonthlySummary(month, year)
      ]);

      console.log('Analytics data loaded:', { categoryBreakdown, monthlyTrends, summary });

      // Process and validate data
      const processedCategoryBreakdown = Array.isArray(categoryBreakdown) ? categoryBreakdown : [];
      const processedMonthlyTrends = Array.isArray(monthlyTrends) ? monthlyTrends : [];
      const processedTotalExpenses = summary?.totalExpenses || 0;

      console.log('Processed data:', { 
        categoryCount: processedCategoryBreakdown.length,
        trendsCount: processedMonthlyTrends.length,
        totalExpenses: processedTotalExpenses
      });

      setAnalyticsData({
        categoryBreakdown: processedCategoryBreakdown,
        monthlyTrends: processedMonthlyTrends,
        totalExpenses: processedTotalExpenses
      });
    } catch (error) {
      console.error('Error loading analytics data:', error);
      // Set empty data on error
      setAnalyticsData({
        categoryBreakdown: [],
        monthlyTrends: [],
        totalExpenses: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const getPieChartData = () => {
    if (!analyticsData?.categoryBreakdown) return null;

    return {
      labels: analyticsData.categoryBreakdown.map(item => item.category),
      datasets: [
        {
          data: analyticsData.categoryBreakdown.map(item => item.amount),
          backgroundColor: CHART_COLORS.slice(0, analyticsData.categoryBreakdown.length),
          borderColor: CHART_COLORS.slice(0, analyticsData.categoryBreakdown.length),
          borderWidth: 1,
        },
      ],
    };
  };

  const getBarChartData = () => {
    if (!analyticsData?.categoryBreakdown) return null;

    return {
      labels: analyticsData.categoryBreakdown.map(item => item.category),
      datasets: [
        {
          label: 'Amount Spent (₹)',
          data: analyticsData.categoryBreakdown.map(item => item.amount),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
      ],
    };
  };

  const getLineChartData = () => {
    if (!analyticsData?.monthlyTrends) return null;

    return {
      labels: analyticsData.monthlyTrends.map(item => item.month),
      datasets: [
        {
          label: 'Monthly Expenses (₹)',
          data: analyticsData.monthlyTrends.map(item => item.amount),
          borderColor: 'rgba(59, 130, 246, 1)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.1,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.label}: ${formatCurrency(context.parsed.y || context.parsed)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value: any) {
            return formatCurrency(value);
          }
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: ${formatCurrency(context.parsed)} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Generate month options for the last 12 months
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
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with total expenses */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-blue-600">{formatCurrency(analyticsData?.totalExpenses || 0)}</h1>
            <p className="text-gray-600 mt-1">Total expenses this month</p>
          </div>
          <div className="flex gap-2 items-center">
            <button
              onClick={loadAnalyticsData}
              disabled={loading}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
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
          </div>
        </div>
      </div>



      {/* Debug Info (can be removed in production) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">Debug Info:</h4>
          <div className="text-xs text-yellow-700">
            <p>Selected Month: {selectedMonth}</p>
            <p>Category Data: {analyticsData?.categoryBreakdown?.length || 0} items</p>
            <p>Trends Data: {analyticsData?.monthlyTrends?.length || 0} items</p>
            <p>Total Expenses: ₹{analyticsData?.totalExpenses || 0}</p>
            <p>Loading: {loading ? 'Yes' : 'No'}</p>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown - Pie Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
          {analyticsData?.categoryBreakdown.length ? (
            <div className="h-64">
              <Pie data={getPieChartData()!} options={pieChartOptions} />
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No expense data available for this month</p>
              <p className="text-sm text-gray-400">Add some expenses to see your category breakdown</p>
            </div>
          )}
        </div>

        {/* Category Spending - Bar Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Spending</h3>
          {analyticsData?.categoryBreakdown.length ? (
            <div className="h-64">
              <Bar data={getBarChartData()!} options={chartOptions} />
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">No expense data available for this month</p>
              <p className="text-sm text-gray-400">Add some expenses to see your spending by category</p>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Trends - Line Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Trends (Last 12 Months)</h3>
        {analyticsData?.monthlyTrends.length ? (
          <div className="h-64">
            <Line data={getLineChartData()!} options={chartOptions} />
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No expense trends available</p>
            <p className="text-sm text-gray-400">Add expenses over multiple months to see your spending trends</p>
          </div>
        )}
      </div>

      {/* Category Details Table */}
      {analyticsData?.categoryBreakdown.length ? (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Category</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Amount</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-700">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData.categoryBreakdown.map((item, index) => {
                  const percentage = ((item.amount / analyticsData.totalExpenses) * 100).toFixed(1);
                  return (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div
                            className="w-4 h-4 rounded mr-3"
                            style={{ backgroundColor: CHART_COLORS[index] }}
                          ></div>
                          {item.category}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-600">
                        {percentage}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Analytics;
