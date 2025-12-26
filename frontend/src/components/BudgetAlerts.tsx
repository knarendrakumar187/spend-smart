import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Bell, DollarSign } from 'lucide-react';
import { budgetService } from '../services/budgetService';
import { formatCurrency, getCurrentMonthYear } from '../utils/helpers';

interface BudgetAlert {
  category: string;
  spent: number;
  budget: number;
  percentage: number;
  severity: 'warning' | 'danger' | 'critical';
}

interface BudgetAlertsProps {
  onDismiss?: (category: string) => void;
}

const BudgetAlerts: React.FC<BudgetAlertsProps> = ({ onDismiss }) => {
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBudgetAlerts();
    // Check for alerts every 30 seconds
    const interval = setInterval(loadBudgetAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadBudgetAlerts = async () => {
    try {
      setLoading(true);
      const budgetStatus = await budgetService.getBudgetStatus(getCurrentMonthYear());
      
      const newAlerts: BudgetAlert[] = [];
      
      Object.keys(budgetStatus).forEach(category => {
        const budgetData = budgetStatus[category];
        if (budgetData && budgetData.budget > 0) {
          const percentage = (budgetData.spent / budgetData.budget) * 100;
          
          let severity: 'warning' | 'danger' | 'critical' = 'warning';
          if (percentage >= 100) severity = 'critical';
          else if (percentage >= 85) severity = 'danger';
          else if (percentage >= 70) severity = 'warning';
          
          // Only show alerts for 70%+ usage
          if (percentage >= 70) {
            newAlerts.push({
              category,
              spent: budgetData.spent,
              budget: budgetData.budget,
              percentage: Math.round(percentage * 10) / 10,
              severity
            });
          }
        }
      });
      
      // Sort by severity and percentage
      newAlerts.sort((a, b) => {
        const severityOrder = { critical: 3, danger: 2, warning: 1 };
        if (severityOrder[a.severity] !== severityOrder[b.severity]) {
          return severityOrder[b.severity] - severityOrder[a.severity];
        }
        return b.percentage - a.percentage;
      });
      
      setAlerts(newAlerts);
    } catch (error) {
      console.error('Error loading budget alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const dismissAlert = (category: string) => {
    setDismissedAlerts(prev => new Set([...prev, category]));
    onDismiss?.(category);
  };

  const getSeverityConfig = (severity: 'warning' | 'danger' | 'critical') => {
    switch (severity) {
      case 'critical':
        return {
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800',
          iconColor: 'text-red-600',
          buttonColor: 'text-red-400 hover:text-red-600',
          iconBg: 'bg-red-100'
        };
      case 'danger':
        return {
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200', 
          textColor: 'text-orange-800',
          iconColor: 'text-orange-600',
          buttonColor: 'text-orange-400 hover:text-orange-600',
          iconBg: 'bg-orange-100'
        };
      default:
        return {
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800', 
          iconColor: 'text-yellow-600',
          buttonColor: 'text-yellow-400 hover:text-yellow-600',
          iconBg: 'bg-yellow-100'
        };
    }
  };

  const visibleAlerts = alerts.filter(alert => !dismissedAlerts.has(alert.category));

  if (loading || visibleAlerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Bell className="h-5 w-5 text-amber-500" />
        <h3 className="text-lg font-semibold text-gray-900">Proactive Budget Alerts</h3>
      </div>
      
      {visibleAlerts.map((alert) => {
        const config = getSeverityConfig(alert.severity);
        
        return (
          <div 
            key={alert.category}
            className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 transition-all duration-300 animate-pulse`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                <div className={`w-10 h-10 ${config.iconBg} rounded-full flex items-center justify-center`}>
                  <AlertTriangle className={`h-5 w-5 ${config.iconColor}`} />
                </div>
                <div>
                  <h4 className={`text-sm font-medium ${config.textColor}`}>
                    {alert.severity === 'critical' && '🚨 '}
                    {alert.severity === 'danger' && '⚠️ '}
                    {alert.severity === 'warning' && '💡 '}
                    {alert.category} Budget Alert
                  </h4>
                  <p className={`text-sm ${config.textColor} mt-1`}>
                    You've spent {formatCurrency(alert.spent)} ({alert.percentage}%) of your {formatCurrency(alert.budget)} budget.
                  </p>
                  {alert.severity === 'critical' && (
                    <p className="text-xs text-red-700 mt-1 font-medium">
                      ⛔ Budget exceeded! Consider reducing expenses in this category.
                    </p>
                  )}
                  {alert.severity === 'danger' && (
                    <p className="text-xs text-orange-700 mt-1">
                      ⚡ Approaching budget limit. Be cautious with further spending.
                    </p>
                  )}
                  {alert.severity === 'warning' && (
                    <p className="text-xs text-yellow-700 mt-1">
                      📊 You're 70% through your budget. Monitor remaining expenses.
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => dismissAlert(alert.category)}
                className={`${config.buttonColor} hover:bg-white hover:bg-opacity-20 p-1 rounded transition-colors`}
                title="Dismiss alert"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {/* Progress bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs mb-1">
                <span className={config.textColor}>Spent</span>
                <span className={config.textColor}>{alert.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    alert.severity === 'critical' ? 'bg-red-500' :
                    alert.severity === 'danger' ? 'bg-orange-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${Math.min(alert.percentage, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BudgetAlerts;
