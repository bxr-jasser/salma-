import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format } from 'date-fns';

const RealTimeChart = ({ data, sensorType, color = '#0ea5e9', unit = '' }) => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (!data || data.length === 0) {
      setChartData([]);
      return;
    }

    // Transform data for chart
    const formatted = data
      .slice()
      .reverse() // Reverse to show oldest to newest
      .slice(-50) // Keep last 50 points
      .map((item) => ({
        time: item.timestamp
          ? format(new Date(item.timestamp * 1000), 'HH:mm:ss')
          : '--',
        timestamp: item.timestamp || 0,
        value: item.value || 0,
      }));

    setChartData(formatted);
  }, [data]);

  const formatTooltipLabel = (label) => {
    return label || '--';
  };

  const formatTooltipValue = (value) => {
    if (value === null || value === undefined) return '--';
    return `${parseFloat(value).toFixed(2)} ${unit}`.trim();
  };

  if (chartData.length === 0) {
    return (
      <div className="card h-full flex items-center justify-center">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <p className="text-lg font-medium">No data available</p>
          <p className="text-sm mt-2">Waiting for sensor readings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card h-full">
      <div className="card-header">
        {sensorType
          .split('_')
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}{' '}
        Over Time
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="time"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            interval="preserveStartEnd"
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{
              value: unit,
              angle: -90,
              position: 'insideLeft',
              style: { textAnchor: 'middle' },
            }}
          />
          <Tooltip
            labelFormatter={formatTooltipLabel}
            formatter={formatTooltipValue}
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6 }}
            name={sensorType
              .split('_')
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RealTimeChart;

