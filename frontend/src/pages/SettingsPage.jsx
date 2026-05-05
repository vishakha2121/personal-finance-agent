import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiUser, FiBell, FiLock, FiMoon, FiSun, FiDollarSign, FiShield } from 'react-icons/fi';
import { showSuccess } from '../components/Common/Toast';

const SettingsPage = () => {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [budget, setBudget] = useState(user?.monthly_budget || 50000);
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    budgetAlerts: true,
    goalReminders: true,
    weeklyReport: true
  });

  const handleSavePreferences = async () => {
    // In a real app, save to backend
    showSuccess('Preferences saved successfully!');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    showSuccess('Password changed successfully!');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage your account preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile Settings */}
          <Card title="Profile Settings" icon={<FiUser className="w-5 h-5" />}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <Input value={user?.full_name || ''} disabled />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <Input value={user?.email || ''} disabled />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username
                </label>
                <Input value={user?.username || ''} disabled />
              </div>
            </div>
          </Card>

          {/* Financial Preferences */}
          <Card title="Financial Preferences" icon={<FiDollarSign className="w-5 h-5" />}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Budget
                </label>
                <Input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseFloat(e.target.value))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  className="input-field"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="INR">Indian Rupee (₹)</option>
                  <option value="USD">US Dollar ($)</option>
                  <option value="EUR">Euro (€)</option>
                  <option value="GBP">British Pound (£)</option>
                </select>
              </div>
              
              <Button onClick={handleSavePreferences} className="w-full">
                Save Preferences
              </Button>
            </div>
          </Card>

          {/* Notification Settings */}
          <Card title="Notifications" icon={<FiBell className="w-5 h-5" />}>
            <div className="space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Email Alerts</span>
                <input
                  type="checkbox"
                  checked={notifications.emailAlerts}
                  onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                  className="toggle-switch"
                />
              </label>
              
              <label className="flex items-center justify-between cursor-pointer">
                <span>Budget Alerts</span>
                <input
                  type="checkbox"
                  checked={notifications.budgetAlerts}
                  onChange={(e) => setNotifications({ ...notifications, budgetAlerts: e.target.checked })}
                  className="toggle-switch"
                />
              </label>
              
              <label className="flex items-center justify-between cursor-pointer">
                <span>Goal Reminders</span>
                <input
                  type="checkbox"
                  checked={notifications.goalReminders}
                  onChange={(e) => setNotifications({ ...notifications, goalReminders: e.target.checked })}
                  className="toggle-switch"
                />
              </label>
              
              <label className="flex items-center justify-between cursor-pointer">
                <span>Weekly Report</span>
                <input
                  type="checkbox"
                  checked={notifications.weeklyReport}
                  onChange={(e) => setNotifications({ ...notifications, weeklyReport: e.target.checked })}
                  className="toggle-switch"
                />
              </label>
            </div>
          </Card>

          {/* Appearance */}
          <Card title="Appearance" icon={isDark ? <FiMoon /> : <FiSun />}>
            <div className="space-y-4">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Dark Mode</span>
                <button
                  onClick={toggleTheme}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isDark ? 'bg-primary-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isDark ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </label>
              
              <div className="pt-4">
                <p className="text-sm text-gray-600">
                  Choose between light and dark theme for better visibility.
                </p>
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card title="Security" icon={<FiShield className="w-5 h-5" />}>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                type="password"
                placeholder="Current Password"
                required
              />
              <Input
                type="password"
                placeholder="New Password"
                required
              />
              <Input
                type="password"
                placeholder="Confirm New Password"
                required
              />
              <Button type="submit" className="w-full">
                Change Password
              </Button>
            </form>
          </Card>
        </div>
      </div>

      <style jsx>{`
        .toggle-switch {
          appearance: none;
          width: 44px;
          height: 24px;
          background-color: #e5e7eb;
          border-radius: 999px;
          position: relative;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .toggle-switch:checked {
          background-color: #4f46e5;
        }
        
        .toggle-switch::before {
          content: '';
          position: absolute;
          width: 20px;
          height: 20px;
          background-color: white;
          border-radius: 50%;
          top: 2px;
          left: 2px;
          transition: transform 0.2s;
        }
        
        .toggle-switch:checked::before {
          transform: translateX(20px);
        }
      `}</style>
    </Layout>
  );
};

export default SettingsPage;