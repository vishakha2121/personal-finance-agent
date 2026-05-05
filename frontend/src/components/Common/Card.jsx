import React from 'react';

const Card = ({ children, title, icon, className = '' }) => {
  return (
    <div className={`card ${className}`}>
      {(title || icon) && (
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {icon && <span className="text-2xl">{icon}</span>}
            {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
          </div>
        </div>
      )}
      {children}
    </div>
  );
};

export default Card;