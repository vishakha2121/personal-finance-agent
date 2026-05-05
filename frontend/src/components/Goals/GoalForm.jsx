import React, { useState } from 'react';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { GOAL_CATEGORIES } from '../../utils/constants';
import { validateGoalTarget, validateGoalDeadline } from '../../utils/validators';

const GoalForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    target_amount: initialData?.target_amount || '',
    current_amount: initialData?.current_amount || 0,
    deadline: initialData?.deadline || '',
    category: initialData?.category || 'other',
    priority: initialData?.priority || 3
  });
  
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Goal name is required';
    }
    
    const targetError = validateGoalTarget(formData.target_amount);
    if (targetError) newErrors.target_amount = targetError;
    
    const deadlineError = validateGoalDeadline(formData.deadline);
    if (deadlineError) newErrors.deadline = deadlineError;
    
    if (formData.current_amount > formData.target_amount) {
      newErrors.current_amount = 'Current amount cannot exceed target amount';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    await onSubmit(formData);
    setSubmitting(false);
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      1: 'Low Priority',
      2: 'Medium-Low',
      3: 'Medium Priority',
      4: 'Medium-High',
      5: 'High Priority'
    };
    return labels[priority];
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Goal Name */}
      <Input
        label="Goal Name *"
        type="text"
        placeholder="e.g., Emergency Fund, Vacation to Goa, New Laptop"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        error={errors.name}
        required
      />

      {/* Target Amount */}
      <Input
        label="Target Amount *"
        type="number"
        step="1000"
        placeholder="Enter target amount"
        value={formData.target_amount}
        onChange={(e) => setFormData({ ...formData, target_amount: parseFloat(e.target.value) || 0 })}
        error={errors.target_amount}
        required
      />

      {/* Current Amount */}
      <Input
        label="Current Amount (Optional)"
        type="number"
        step="1000"
        placeholder="Amount already saved"
        value={formData.current_amount}
        onChange={(e) => setFormData({ ...formData, current_amount: parseFloat(e.target.value) || 0 })}
        error={errors.current_amount}
      />

      {/* Deadline */}
      <Input
        label="Deadline *"
        type="date"
        value={formData.deadline}
        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
        error={errors.deadline}
        required
      />

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category *
        </label>
        <select
          className="input-field"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          required
        >
          {GOAL_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Priority Slider */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Priority Level: {getPriorityLabel(formData.priority)}
        </label>
        <input
          type="range"
          min="1"
          max="5"
 step="1"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-blue-50 p-3 rounded-lg">
        <p className="text-xs text-blue-800">
          💡 <strong>Smart Goal Tips:</strong>
        </p>
        <ul className="text-xs text-blue-700 mt-1 space-y-1 list-disc list-inside">
          <li>Set realistic targets based on your monthly savings capacity</li>
          <li>Break large goals into smaller milestones</li>
          <li>Review and update your progress weekly</li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button type="submit" variant="primary" className="flex-1" loading={submitting}>
          {initialData ? 'Update Goal' : 'Create Goal'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default GoalForm;