import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import OverviewCards from '../components/Dashboard/OverviewCards';
import SpendingChart from '../components/Dashboard/SpendingChart';
import RecentTransactions from '../components/Dashboard/RecentTransactions';
import GoalsProgress from '../components/Dashboard/GoalsProgress';
import AIInsights from '../components/Dashboard/AIInsights';
import Card from '../components/Common/Card';
import { transactionService } from '../services/transactionService';
import { goalService } from '../services/goalService';
import Loader from '../components/Common/Loader';

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [summaryData, transactionsData, goalsData] = await Promise.all([
        transactionService.getSummary(),
        transactionService.getAll({ limit: 10 }),
        goalService.getAll(),
      ]);
      setSummary(summaryData);
      setTransactions(transactionsData);
      setGoals(goalsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your financial overview</p>
        </div>

        <OverviewCards summary={summary} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Spending Breakdown" icon="📊">
            <SpendingChart data={summary} />
          </Card>

          <Card title="Active Goals" icon="🎯">
            <GoalsProgress goals={goals} />
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Recent Transactions" icon="📝">
            <RecentTransactions transactions={transactions} />
          </Card>

          <Card title="AI Insights" icon="🤖">
            <AIInsights />
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;