import React from 'react';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';

interface BudgetAlertProps {
  category: string;
  budgetAmount: number;
  spentAmount: number;
  percentage: number;
}

const BudgetAlert: React.FC<BudgetAlertProps> = ({ 
  category, 
  budgetAmount, 
  spentAmount, 
  percentage 
}) => {
  const getAlertType = () => {
    if (percentage >= 100) return 'danger';
    if (percentage >= 80) return 'warning';
    return 'info';
  };

  const alertType = getAlertType();

  const alertStyles = {
    danger: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const iconStyles = {
    danger: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500'
  };

  return (
    <div className={`border rounded-lg p-4 ${alertStyles[alertType]}`}>
      <div className="flex items-center space-x-2">
        {alertType === 'danger' ? (
          <AlertCircle className={`w-5 h-5 ${iconStyles[alertType]}`} />
        ) : (
          <AlertTriangle className={`w-5 h-5 ${iconStyles[alertType]}`} />
        )}
        <div className="flex-1">
          <h4 className="font-medium">{category}</h4>
          <p className="text-sm">
            {formatCurrency(spentAmount)} of {formatCurrency(budgetAmount)} spent ({percentage.toFixed(1)}%)
          </p>
        </div>
      </div>
    </div>
  );
};

export default BudgetAlert;