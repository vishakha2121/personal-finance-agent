import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome, FiList, FiTarget, FiZap, FiMessageCircle, FiSettings 
} from 'react-icons/fi';

const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/transactions', label: 'Transactions', icon: FiList },
    { path: '/goals', label: 'Goals', icon: FiTarget },
    { path: '/insights', label: 'Insights', icon: FiZap },
    { path: '/agent', label: 'AI Agent', icon: FiMessageCircle },
    { path: '/settings', label: 'Settings', icon: FiSettings },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 min-h-screen">
      <nav className="mt-8 px-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;