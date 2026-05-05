export const formatCurrency = (amount, currency = 'INR') => {
  if (currency === 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getCategoryIcon = (category) => {
  const icons = {
    food: '🍔',
    groceries: '🛒',
    transport: '🚗',
    entertainment: '🎬',
    shopping: '🛍️',
    bills: '💡',
    health: '🏥',
    education: '📚',
    rent: '🏠',
    salary: '💰',
    investment: '📈',
    other: '📦',
  };
  return icons[category.toLowerCase()] || '💰';
};

export const getCategoryColor = (category) => {
  const colors = {
    food: '#ef4444',
    groceries: '#10b981',
    transport: '#3b82f6',
    entertainment: '#8b5cf6',
    shopping: '#f59e0b',
    bills: '#6b7280',
    health: '#ec489a',
    education: '#14b8a6',
    rent: '#6366f1',
    salary: '#22c55e',
    investment: '#a855f7',
  };
  return colors[category.toLowerCase()] || '#9ca3af';
};