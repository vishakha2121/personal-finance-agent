import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import Modal from '../components/Common/Modal';
import TransactionList from '../components/Transactions/TransactionList';
import TransactionForm from '../components/Transactions/TransactionForm';
import TransactionFilters from '../components/Transactions/TransactionFilters';
import CategoryPieChart from '../components/Transactions/CategoryPieChart';
import { useTransactions } from '../hooks/useTransactions';
import { FiPlus, FiDownload } from 'react-icons/fi';

const TransactionsPage = () => {
  const { 
    transactions, 
    loading, 
    summary,
    loadTransactions, 
    addTransaction, 
    deleteTransaction,
    loadSummary
  } = useTransactions();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    category: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    loadTransactions(filters);
    loadSummary();
  }, [filters]);

  const handleExport = () => {
    const csv = convertToCSV(transactions);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${new Date().toISOString()}.csv`;
    a.click();
  };

  const convertToCSV = (data) => {
    const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];
    const rows = data.map(t => [
      new Date(t.date).toLocaleDateString(),
      t.description || t.category,
      t.category,
      t.amount,
      t.transaction_type
    ]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
            <p className="text-gray-600">Track all your income and expenses</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleExport}>
              <FiDownload className="w-4 h-4" />
              Export CSV
            </Button>
            <Button onClick={() => setIsModalOpen(true)}>
              <FiPlus className="w-4 h-4" />
              Add Transaction
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TransactionFilters filters={filters} setFilters={setFilters} />
          </div>
          <div>
            <Card title="Spending Overview" icon="📊">
              <CategoryPieChart transactions={transactions} />
            </Card>
          </div>
        </div>

        <Card title="Transaction History" icon="📝">
          <TransactionList 
            transactions={transactions}
            loading={loading}
            onDelete={deleteTransaction}
          />
        </Card>

        {/* Add Transaction Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Add New Transaction"
        >
          <TransactionForm 
            onSubmit={async (data) => {
              const success = await addTransaction(data);
              if (success) {
                setIsModalOpen(false);
                loadSummary();
              }
            }}
            onCancel={() => setIsModalOpen(false)}
          />
        </Modal>
      </div>
    </Layout>
  );
};

export default TransactionsPage;