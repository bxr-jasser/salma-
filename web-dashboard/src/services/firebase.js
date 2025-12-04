import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, query, orderByKey, limitToLast, off } from 'firebase/database';

// ==================== FIREBASE CONFIGURATION ====================
// TODO: Replace with your Firebase configuration from Firebase Console
// Go to Project Settings > Your apps > Web app > Config

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// ==================== INITIALIZE FIREBASE ====================

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// ==================== DATABASE REFS ====================

// Get reference to latest sensor data for a device
export const getLatestDataRef = (deviceId) => {
  return ref(database, `devices/${deviceId}/latest`);
};

// Get reference to historical sensor data
export const getSensorDataRef = (deviceId, sensorType, limit = 100) => {
  const path = `sensor_data`;
  const dataRef = ref(database, path);
  // Note: Realtime Database doesn't support complex queries like Firestore
  // We'll filter on the client side for historical data
  return dataRef;
};

// ==================== REAL-TIME LISTENERS ====================

/**
 * Subscribe to real-time updates for latest sensor readings
 * @param {string} deviceId - The device ID to listen to
 * @param {function} callback - Callback function that receives the data snapshot
 * @returns {function} Unsubscribe function
 */
export const subscribeToLatestData = (deviceId, callback) => {
  const latestRef = getLatestDataRef(deviceId);
  
  const unsubscribe = onValue(latestRef, (snapshot) => {
    const data = snapshot.val();
    callback(data);
  }, (error) => {
    console.error('Error listening to latest data:', error);
    callback(null, error);
  });
  
  return () => off(latestRef);
};

/**
 * Subscribe to all sensor data updates for a specific sensor type
 * @param {string} sensorType - Type of sensor (temperature, humidity, soil_moisture)
 * @param {function} callback - Callback function that receives new data
 * @param {number} limit - Maximum number of recent entries to keep
 * @returns {function} Unsubscribe function
 */
export const subscribeToSensorData = (sensorType, callback, limit = 50) => {
  const sensorRef = ref(database, 'sensor_data');
  
  const unsubscribe = onValue(sensorRef, (snapshot) => {
    const allData = snapshot.val();
    if (!allData) {
      callback([]);
      return;
    }
    
    // Filter data by sensor type and device
    const filteredData = [];
    Object.keys(allData).forEach(key => {
      if (key.includes(sensorType)) {
        const entry = allData[key];
        if (entry && entry.sensorType === sensorType) {
          filteredData.push({
            ...entry,
            id: key
          });
        }
      }
    });
    
    // Sort by timestamp (newest first) and limit
    filteredData.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    callback(filteredData.slice(0, limit));
  }, (error) => {
    console.error('Error listening to sensor data:', error);
    callback([], error);
  });
  
  return () => off(sensorRef);
};

/**
 * Get all devices currently sending data
 * @param {function} callback - Callback function that receives device list
 * @returns {function} Unsubscribe function
 */
export const subscribeToDevices = (callback) => {
  const devicesRef = ref(database, 'devices');
  
  const unsubscribe = onValue(devicesRef, (snapshot) => {
    const devices = snapshot.val();
    if (!devices) {
      callback([]);
      return;
    }
    
    const deviceList = Object.keys(devices).map(deviceId => ({
      deviceId,
      ...devices[deviceId]
    }));
    
    callback(deviceList);
  }, (error) => {
    console.error('Error listening to devices:', error);
    callback([], error);
  });
  
  return () => off(devicesRef);
};

/**
 * Format sensor data for charts and display
 * @param {object} rawData - Raw data from Firebase
 * @returns {object} Formatted data object
 */
export const formatSensorData = (rawData) => {
  if (!rawData) return null;
  
  const formatted = {};
  Object.keys(rawData).forEach(sensorType => {
    const sensorData = rawData[sensorType];
    if (sensorData) {
      formatted[sensorType] = {
        value: sensorData.value || 0,
        timestamp: sensorData.timestamp || Date.now() / 1000,
        deviceId: sensorData.deviceId || 'Unknown',
        sensorType: sensorData.sensorType || sensorType
      };
    }
  });
  
  return formatted;
};

export default database;

