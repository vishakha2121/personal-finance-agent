import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiMenu, FiX, FiHome, FiList, FiTarget, 
  FiLightbulb, FiMessageCircle, FiSettings 
} from 'react-icons/fi';

const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: FiHome },
    { path: '/transactions', label: 'Transactions', icon: FiList },
    { path: '/goals', label: 'Goals', icon: FiTarget },
    { path: '/insights', label: 'Insights', icon: FiLightbulb },
    { path: '/agent', label: 'AI Agent', icon: FiMessageCircle },
    { path: '/settings', label: 'Settings', icon: FiSettings },
  ];
  
  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-primary-600 text-white p-3 rounded-full shadow-lg md:hidden"
      >
        <FiMenu className="w-6 h-6" />
      </button>
      
      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setIsOpen(false)}
          />
          
          <div className="fixed right-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-800 shadow-xl animate-slide-up">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <span className="font-bold text-lg">Menu</span>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            
            <nav className="p-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 mb-2 rounded-lg transition-all ${
                      isActive
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileNav;