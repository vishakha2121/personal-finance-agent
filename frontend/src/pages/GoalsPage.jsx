import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import Modal from '../components/Common/Modal';
import Input from '../components/Common/Input';
import GoalsList from '../components/Goals/GoalsList';
import GoalProgressBar from '../components/Goals/GoalProgressBar';
import GoalRecommendations from '../components/Goals/GoalRecommendations';
import { goalService } from '../services/goalService';
import { useGoals } from '../hooks/useGoals';
import { showSuccess, showError } from '../components/Common/Toast';
import { FiPlus } from 'react-icons/fi';

const GoalsPage = () => {
  const { goals, loading, loadGoals, addGoal, updateGoal, deleteGoal } = useGoals();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    target_amount: '',
    current_amount: 0,
    deadline: '',
    category: 'other',
    priority: 3
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await addGoal(formData);
    if (success) {
      setIsModalOpen(false);
      setFormData({
        name: '',
        target_amount: '',
        current_amount: 0,
        deadline: '',
        category: 'other',
        priority: 3
      });
    }
  };

  const handleUpdateProgress = async (goalId, currentAmount) => {
    await updateGoal(goalId, { current_amount: currentAmount });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Financial Goals</h1>
            <p className="text-gray-600">Track and achieve your saving targets</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <FiPlus className="w-4 h-4" />
            Add Goal
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card title="Your Goals" icon="🎯">
              <GoalsList 
                goals={goals} 
                loading={loading}
                onUpdateProgress={handleUpdateProgress}
                onDelete={deleteGoal}
              />
            </Card>
          </div>
          
          <div>
            <Card title="AI Recommendations" icon="🤖">
              <GoalRecommendations goals={goals} />
            </Card>
          </div>
        </div>

        <Card title="Overall Progress" icon="📊">
          <GoalProgressBar goals={goals} />
        </Card>

        {/* Add Goal Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create New Goal"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Goal Name"
              placeholder="e.g., Emergency Fund, Vacation, New Car"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            
            <Input
              label="Target Amount"
              type="number"
              placeholder="Enter target amount"
              value={formData.target_amount}
              onChange={(e) => setFormData({ ...formData, target_amount: parseFloat(e.target.value) })}
              required
            />
            
            <Input
              label="Current Amount (Optional)"
              type="number"
              placeholder="Amount already saved"
              value={formData.current_amount}
              onChange={(e) => setFormData({ ...formData, current_amount: parseFloat(e.target.value) })}
            />
            
            <Input
              label="Deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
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
                <option value="emergency">Emergency Fund</option>
                <option value="vacation">Vacation</option>
                <option value="education">Education</option>
                <option value="investment">Investment</option>
                <option value="home">Home Purchase</option>
                <option value="vehicle">Vehicle</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority (1-5)
              </label>
              <select
                className="input-field"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
              >
                <option value={1}>1 - Low Priority</option>
                <option value={2}>2 - Medium-Low</option>
                <option value={3}>3 - Medium Priority</option>
                <option value={4}>4 - Medium-High</option>
                <option value={5}>5 - High Priority</option>
              </select>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button type="submit" variant="primary" className="flex-1">
                Create Goal
              </Button>
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Layout>
  );
};

export default GoalsPage;