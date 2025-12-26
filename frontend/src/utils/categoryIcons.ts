export const categoryIcons: Record<string, string> = {
  'Food': '🍽️',
  'Transport': '🚗',
  'Entertainment': '🎬',
  'Shopping': '🛒',
  'Health': '💊',
  'Healthcare': '💊',
  'Education': '📚',
  'Utilities': '⚡',
  'Rent': '🏠',
  'Travel': '✈️',
  'Insurance': '🛡️',
  'Investment': '💰',
  'Other': '📝'
};

export const getCategoryIcon = (category: string): string => {
  return categoryIcons[category] || '📝';
};

export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    'Food': 'bg-orange-100 text-orange-600',
    'Transport': 'bg-blue-100 text-blue-600',
    'Entertainment': 'bg-purple-100 text-purple-600',
    'Shopping': 'bg-pink-100 text-pink-600',
    'Health': 'bg-green-100 text-green-600',
    'Healthcare': 'bg-green-100 text-green-600',
    'Education': 'bg-indigo-100 text-indigo-600',
    'Utilities': 'bg-yellow-100 text-yellow-600',
    'Rent': 'bg-gray-100 text-gray-600',
    'Travel': 'bg-teal-100 text-teal-600',
    'Insurance': 'bg-red-100 text-red-600',
    'Investment': 'bg-emerald-100 text-emerald-600',
    'Other': 'bg-slate-100 text-slate-600'
  };
  return colors[category] || 'bg-slate-100 text-slate-600';
};
