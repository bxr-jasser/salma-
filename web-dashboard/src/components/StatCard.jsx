import React from 'react';

const StatCard = ({ title, value, unit, icon, status = 'normal', subtitle }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'good':
        return 'text-green-500';
      case 'warning':
        return 'text-yellow-500';
      case 'danger':
        return 'text-red-500';
      default:
        return 'text-blue-500';
    }
  };

  const formatValue = (val) => {
    if (val === null || val === undefined) return '--';
    if (typeof val === 'number') {
      return val.toFixed(1);
    }
    return val;
  };

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-2">
        <p className="stat-label">{title}</p>
        {icon && (
          <div className={`text-2xl ${getStatusColor()}`}>
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-baseline space-x-2">
        <p className="stat-value">{formatValue(value)}</p>
        {unit && (
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {unit}
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default StatCard;

