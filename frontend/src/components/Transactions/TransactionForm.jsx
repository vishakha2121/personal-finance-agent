import React, { useState } from 'react';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { CATEGORIES, TRANSACTION_TYPES } from '../../utils/constants';
import { validateTransaction } from '../../utils/validators';

const TransactionForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    amount: initialData?.amount || '',
    category: initialData?.category || 'food',
    description: initialData?.description || '',
    transaction_type: initialData?.transaction_type || 'expense',
    date: initialData?.date || new Date().toISOString().split('T')[0]
  });
  
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validation = validateTransaction(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Transaction Type
        </label>
        <div className="flex gap-4">
          {TRANSACTION_TYPES.map((type) => (
            <label key={type.value} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={type.value}
                checked={formData.transaction_type === type.value}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                className="w-4 h-4 text-primary-600"
              />
              <span className="text-sm">{type.label}</span>
            </label>
          ))}
        </div>
      </div>

      <Input
        label="Amount"
        type="number"
        step="0.01"
        placeholder="Enter amount"
        value={formData.amount}
        onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
        error={errors.amount}
        required
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <select
          className="input-field"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.icon} {cat.label}
            </option>
          ))}
        </select>
      </div>

      <Input
        label="Description (Optional)"
        placeholder="e.g., Lunch at restaurant"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />

      <Input
        label="Date"
        type="date"
        value={formData.date}
        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
        error={errors.date}
        required
      />

      <div className="flex gap-3 pt-4">
        <Button type="submit" variant="primary" className="flex-1" loading={submitting}>
          {initialData ? 'Update' : 'Add'} Transaction
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;