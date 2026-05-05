import { useState } from 'react';
import { transactionService } from '../services/transactionService';
import { showSuccess, showError } from '../components/Common/Toast';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const loadTransactions = async (filters = {}) => {
    setLoading(true);
    try {
      const data = await transactionService.getAll(filters);
      setTransactions(data);
    } catch (error) {
      console.error('Failed to load transactions:', error);
      showError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async (days = 30) => {
    try {
      const data = await transactionService.getSummary(days);
      setSummary(data);
    } catch (error) {
      console.error('Failed to load summary:', error);
    }
  };

  const addTransaction = async (transaction) => {
    try {
      const newTransaction = await transactionService.create(transaction);
      setTransactions(prev => [newTransaction, ...prev]);
      showSuccess('Transaction added successfully');
      await loadSummary();
      return true;
    } catch (error) {
      console.error('Failed to add transaction:', error);
      showError(error.response?.data?.detail || 'Failed to add transaction');
      return false;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await transactionService.delete(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      showSuccess('Transaction deleted successfully');
      await loadSummary();
      return true;
    } catch (error) {
      console.error('Failed to delete transaction:', error);
      showError('Failed to delete transaction');
      return false;
    }
  };

  return {
    transactions,
    loading,
    summary,
    loadTransactions,
    loadSummary,
    addTransaction,
    deleteTransaction
  };
};