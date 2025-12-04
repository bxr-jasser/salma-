import React from 'react';
import { format } from 'date-fns';

const DataTable = ({ data, loading = false }) => {
  if (loading) {
    return (
      <div className="card">
        <div className="card-header">Recent Readings</div>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="card">
        <div className="card-header">Recent Readings</div>
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>No data available</p>
          <p className="text-sm mt-2">Sensor readings will appear here</p>
        </div>
      </div>
    );
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '--';
    try {
      return format(new Date(timestamp * 1000), 'MMM dd, yyyy HH:mm:ss');
    } catch (e) {
      return 'Invalid date';
    }
  };

  const formatSensorType = (type) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getValueColor = (sensorType, value) => {
    if (sensorType === 'temperature') {
      if (value > 30) return 'text-red-600 dark:text-red-400';
      if (value > 25) return 'text-yellow-600 dark:text-yellow-400';
      return 'text-green-600 dark:text-green-400';
    }
    if (sensorType === 'humidity') {
      if (value > 80) return 'text-yellow-600 dark:text-yellow-400';
      if (value < 30) return 'text-red-600 dark:text-red-400';
      return 'text-green-600 dark:text-green-400';
    }
    if (sensorType === 'soil_moisture') {
      if (value < 30) return 'text-red-600 dark:text-red-400';
      if (value < 60) return 'text-yellow-600 dark:text-yellow-400';
      return 'text-green-600 dark:text-green-400';
    }
    return 'text-gray-900 dark:text-white';
  };

  // Sort by timestamp (newest first) and limit to 20
  const sortedData = [...data]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, 20);

  return (
    <div className="card">
      <div className="card-header">Recent Readings</div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Time
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Device
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Sensor
              </th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Value
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((item, index) => (
              <tr
                key={item.id || index}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                  {formatTimestamp(item.timestamp)}
                </td>
                <td className="py-3 px-4 text-sm">
                  <span className="badge badge-success">{item.deviceId || 'Unknown'}</span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                  {formatSensorType(item.sensorType || 'unknown')}
                </td>
                <td className={`py-3 px-4 text-sm text-right font-semibold ${getValueColor(
                  item.sensorType,
                  item.value
                )}`}>
                  {item.value !== null && item.value !== undefined
                    ? parseFloat(item.value).toFixed(2)
                    : '--'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;

