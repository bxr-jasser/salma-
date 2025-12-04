import React, { useEffect, useState } from 'react';
import {
  subscribeToLatestData,
  subscribeToSensorData,
  formatSensorData,
} from '../services/firebase';
import StatCard from '../components/StatCard';
import RealTimeChart from '../components/RealTimeChart';
import DataTable from '../components/DataTable';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';

const Dashboard = () => {
  // Default device ID - update this to match your Arduino DEVICE_ID
  const DEVICE_ID = 'ESP32_001';

  // State management
  const [latestData, setLatestData] = useState(null);
  const [temperatureData, setTemperatureData] = useState([]);
  const [humidityData, setHumidityData] = useState([]);
  const [moistureData, setMoistureData] = useState([]);
  const [allSensorData, setAllSensorData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  // Current sensor values
  const temperature = latestData?.temperature?.value || null;
  const humidity = latestData?.humidity?.value || null;
  const soilMoisture = latestData?.soil_moisture?.value || null;

  // Setup Firebase subscriptions
  useEffect(() => {
    let unsubscribeLatest = null;
    let unsubscribeTemperature = null;
    let unsubscribeHumidity = null;
    let unsubscribeMoisture = null;

    const initializeSubscriptions = () => {
      try {
        // Subscribe to latest data for real-time stat cards
        unsubscribeLatest = subscribeToLatestData(DEVICE_ID, (data, err) => {
          if (err) {
            setError(err.message);
            setConnected(false);
            return;
          }

          const formatted = formatSensorData(data);
          setLatestData(formatted);
          setConnected(true);
          setLoading(false);
          setError(null);
        });

        // Subscribe to temperature historical data
        unsubscribeTemperature = subscribeToSensorData(
          'temperature',
          (data, err) => {
            if (err) {
              console.error('Temperature data error:', err);
              return;
            }
            setTemperatureData(data || []);
          },
          100
        );

        // Subscribe to humidity historical data
        unsubscribeHumidity = subscribeToSensorData(
          'humidity',
          (data, err) => {
            if (err) {
              console.error('Humidity data error:', err);
              return;
            }
            setHumidityData(data || []);
          },
          100
        );

        // Subscribe to soil moisture historical data
        unsubscribeMoisture = subscribeToSensorData(
          'soil_moisture',
          (data, err) => {
            if (err) {
              console.error('Moisture data error:', err);
              return;
            }
            setMoistureData(data || []);

            // Combine all sensor data for the table
            const combined = [
              ...(data || []),
              ...temperatureData,
              ...humidityData,
            ];
            setAllSensorData(combined);
          },
          100
        );
      } catch (err) {
        setError(err.message || 'Failed to connect to Firebase');
        setLoading(false);
        setConnected(false);
      }
    };

    // Small delay to ensure Firebase is initialized
    const timer = setTimeout(initializeSubscriptions, 500);

    // Cleanup subscriptions on unmount
    return () => {
      clearTimeout(timer);
      if (unsubscribeLatest) unsubscribeLatest();
      if (unsubscribeTemperature) unsubscribeTemperature();
      if (unsubscribeHumidity) unsubscribeHumidity();
      if (unsubscribeMoisture) unsubscribeMoisture();
    };
  }, [DEVICE_ID]);

  // Update all sensor data when individual arrays change
  useEffect(() => {
    const combined = [
      ...temperatureData,
      ...humidityData,
      ...moistureData,
    ].filter((item) => item && item.timestamp);

    // Remove duplicates based on id
    const unique = Array.from(
      new Map(combined.map((item) => [item.id || `${item.timestamp}_${item.sensorType}`, item])).values()
    );

    setAllSensorData(unique);
  }, [temperatureData, humidityData, moistureData]);

  // Determine status for stat cards
  const getTemperatureStatus = (temp) => {
    if (temp === null || temp === undefined) return 'normal';
    if (temp > 30) return 'danger';
    if (temp > 25) return 'warning';
    return 'good';
  };

  const getHumidityStatus = (hum) => {
    if (hum === null || hum === undefined) return 'normal';
    if (hum > 80 || hum < 30) return 'warning';
    return 'good';
  };

  const getMoistureStatus = (moist) => {
    if (moist === null || moist === undefined) return 'normal';
    if (moist < 30) return 'danger';
    if (moist < 60) return 'warning';
    return 'good';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                IoT Sensor Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Real-time monitoring of sensor data
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    connected
                      ? 'bg-green-500 animate-pulse'
                      : 'bg-red-500'
                  }`}
                ></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6">
            <ErrorAlert
              message={error}
              onRetry={() => {
                setError(null);
                setLoading(true);
                window.location.reload();
              }}
            />
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Connecting to Firebase..." />
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <StatCard
                title="Temperature"
                value={temperature}
                unit="°C"
                icon="🌡️"
                status={getTemperatureStatus(temperature)}
                subtitle={
                  temperature !== null
                    ? `Last updated: ${new Date().toLocaleTimeString()}`
                    : 'Waiting for data...'
                }
              />
              <StatCard
                title="Humidity"
                value={humidity}
                unit="%"
                icon="💧"
                status={getHumidityStatus(humidity)}
                subtitle={
                  humidity !== null
                    ? `Last updated: ${new Date().toLocaleTimeString()}`
                    : 'Waiting for data...'
                }
              />
              <StatCard
                title="Soil Moisture"
                value={soilMoisture}
                unit="%"
                icon="🌱"
                status={getMoistureStatus(soilMoisture)}
                subtitle={
                  soilMoisture !== null
                    ? `Last updated: ${new Date().toLocaleTimeString()}`
                    : 'Waiting for data...'
                }
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <RealTimeChart
                data={temperatureData}
                sensorType="temperature"
                color="#ef4444"
                unit="°C"
              />
              <RealTimeChart
                data={humidityData}
                sensorType="humidity"
                color="#3b82f6"
                unit="%"
              />
            </div>

            {/* Soil Moisture Chart (Full Width) */}
            <div className="mb-8">
              <RealTimeChart
                data={moistureData}
                sensorType="soil_moisture"
                color="#10b981"
                unit="%"
              />
            </div>

            {/* Data Table */}
            <div>
              <DataTable data={allSensorData} loading={loading} />
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            IoT Sensor Dashboard • Device: {DEVICE_ID} •{' '}
            {connected ? 'Live' : 'Offline'}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;

