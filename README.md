# IoT Sensor Dashboard - Complete End-to-End Solution

A comprehensive IoT solution that collects real-time sensor data from Arduino/ESP32 devices, stores it in Firebase, and displays it on a modern web dashboard with live updates.

## 🌟 Features

- **Real-time Sensor Data Collection**: ESP32/ESP8266 reads from multiple sensors (temperature, humidity, soil moisture)
- **Firebase Integration**: Automatic data transmission to Firebase Realtime Database
- **Live Web Dashboard**: React-based dashboard with real-time charts and data visualization
- **Modern UI**: Clean, responsive design with dark mode support
- **Multiple Sensors**: Easily configurable for different sensor types

## 📁 Project Structure

```
salma/
├── arduino/                          # Arduino/ESP32 code
│   ├── iot_sensor_firebase.ino       # Main Arduino sketch
│   └── README.md                     # Arduino setup guide
├── web-dashboard/                    # React frontend application
│   ├── src/
│   │   ├── components/               # Reusable React components
│   │   │   ├── StatCard.jsx          # Summary statistics cards
│   │   │   ├── RealTimeChart.jsx     # Real-time line charts
│   │   │   ├── DataTable.jsx         # Data table component
│   │   │   ├── LoadingSpinner.jsx    # Loading state
│   │   │   └── ErrorAlert.jsx        # Error handling
│   │   ├── pages/
│   │   │   └── Dashboard.jsx         # Main dashboard page
│   │   ├── services/
│   │   │   └── firebase.js           # Firebase configuration & helpers
│   │   ├── App.jsx                   # Root component
│   │   ├── main.jsx                  # Entry point
│   │   └── index.css                 # Global styles
│   ├── package.json                  # Dependencies
│   ├── vite.config.js                # Vite configuration
│   └── tailwind.config.js            # Tailwind CSS configuration
├── FIREBASE_SETUP.md                 # Detailed Firebase setup guide
└── README.md                         # This file
```

## 🚀 Quick Start

### Prerequisites

- **Arduino IDE** with ESP32/ESP8266 board support
- **Node.js** (v16 or higher) and npm
- **Firebase account** (free tier is sufficient)
- **ESP32 or ESP8266** development board
- **Sensors**: DHT22/DHT11 (temperature/humidity), Soil Moisture Sensor

### Step 1: Firebase Setup

1. Follow the detailed guide in **[FIREBASE_SETUP.md](./FIREBASE_SETUP.md)**
2. Create a Firebase project
3. Enable Realtime Database
4. Copy your Firebase configuration values

### Step 2: Arduino/ESP32 Setup

1. **Install Arduino IDE** and board support:
   - See **[arduino/README.md](./arduino/README.md)** for detailed instructions

2. **Install Required Libraries**:
   - `FirebaseESP32` (or `FirebaseESP8266` for ESP8266)
   - `DHT sensor library` by Adafruit
   - `Adafruit Unified Sensor` (dependency)

3. **Configure the Sketch**:
   - Open `arduino/iot_sensor_firebase.ino`
   - Update WiFi credentials:
     ```cpp
     #define WIFI_SSID "YOUR_WIFI_SSID"
     #define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
     ```
   - Update Firebase configuration:
     ```cpp
     #define FIREBASE_HOST "your-project-id-default-rtdb.firebaseio.com"
     #define FIREBASE_AUTH ""  // Leave empty for development
     ```
   - Update device ID:
     ```cpp
     #define DEVICE_ID "ESP32_001"
     ```

4. **Upload and Monitor**:
   - Upload the code to your ESP32/ESP8266
   - Open Serial Monitor (115200 baud) to see connection status
   - Verify data is being sent to Firebase

### Step 3: Web Dashboard Setup

1. **Navigate to the dashboard directory**:
   ```bash
   cd web-dashboard
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Firebase**:
   - Open `src/services/firebase.js`
   - Replace the `firebaseConfig` object with your Firebase configuration:
     ```javascript
     const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
       databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_PROJECT_ID.appspot.com",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
     };
     ```

4. **Update Device ID** (if different):
   - Open `src/pages/Dashboard.jsx`
   - Update `DEVICE_ID` constant to match your Arduino device ID

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   - The dashboard should automatically open at `http://localhost:3000`
   - You should see real-time sensor data updating!

## 📊 Dashboard Features

### Real-time Statistics Cards
- Current temperature, humidity, and soil moisture
- Color-coded status indicators (good/warning/danger)
- Last update timestamps

### Live Charts
- Temperature over time (red line)
- Humidity over time (blue line)
- Soil moisture over time (green line)
- Automatic updates as new data arrives

### Data Table
- Recent sensor readings
- Timestamps, device IDs, sensor types, and values
- Color-coded values based on thresholds

## 🔧 Configuration

### Changing Sensor Types

The code uses generic sensor types. To adapt for different sensors:

1. **In Arduino code** (`iot_sensor_firebase.ino`):
   - Add new sensor reading logic in `loop()`
   - Call `sendSensorData()` with your sensor type and value
   - Update pin definitions

2. **In Dashboard** (`Dashboard.jsx`):
   - Add new `StatCard` components for your sensors
   - Add new `RealTimeChart` components
   - Update subscriptions if needed

### Adjusting Update Intervals

**Arduino**: Change `SENDING_INTERVAL` in `iot_sensor_firebase.ino`:
```cpp
#define SENDING_INTERVAL 5000  // Milliseconds (5000 = 5 seconds)
```

**Dashboard**: Data updates automatically when Firebase receives new data (no configuration needed).

### Customizing Thresholds

Edit the status determination functions in `Dashboard.jsx`:
- `getTemperatureStatus()` - Temperature thresholds
- `getHumidityStatus()` - Humidity thresholds
- `getMoistureStatus()` - Soil moisture thresholds

## 🐛 Troubleshooting

### Arduino Issues

- **WiFi connection fails**: Check SSID and password are correct
- **Firebase errors**: Verify `FIREBASE_HOST` is correct (no `https://` prefix)
- **Sensor readings are NaN**: Check wiring and sensor type (DHT11 vs DHT22)
- **Compilation errors**: Ensure all libraries are installed

### Dashboard Issues

- **No data showing**: 
  - Verify Firebase configuration is correct
  - Check that Arduino device ID matches dashboard `DEVICE_ID`
  - Open browser console for error messages
- **Connection status shows "Disconnected"**:
  - Check Firebase security rules allow read access
  - Verify database URL is correct

### Firebase Issues

- **Permission denied**: Update security rules in Firebase Console
- **No data in database**: Check Arduino Serial Monitor for errors

## 📝 Data Structure

Data is stored in Firebase Realtime Database with this structure:

```
sensor_data/
  └── {timestamp}_{sensorType}/
      ├── deviceId: "ESP32_001"
      ├── timestamp: 1234567890
      ├── sensorType: "temperature"
      └── value: 25.5

devices/
  └── {deviceId}/
      └── latest/
          ├── temperature/
          │   ├── deviceId: "ESP32_001"
          │   ├── timestamp: 1234567890
          │   ├── sensorType: "temperature"
          │   └── value: 25.5
          ├── humidity/ ...
          └── soil_moisture/ ...
```

## 🔒 Security Notes

⚠️ **Important**: The default Firebase security rules allow public read/write access for development. For production:

1. Enable Firebase Authentication
2. Update security rules to require authentication
3. Implement proper user authentication in the dashboard

See `FIREBASE_SETUP.md` for security rule examples.

## 📚 Additional Resources

- [Firebase Realtime Database Documentation](https://firebase.google.com/docs/database)
- [ESP32 Arduino Core](https://github.com/espressif/arduino-esp32)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

## 🛠️ Technologies Used

- **Arduino/ESP32**: Hardware platform
- **Firebase Realtime Database**: Cloud data storage
- **React 18**: Frontend framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **Recharts**: Data visualization
- **Firebase SDK**: JavaScript SDK for Firebase

## 📄 License

This project is provided as-is for educational purposes. Feel free to modify and extend it for your needs.

## 🤝 Contributing

This is an educational project, but suggestions and improvements are welcome!

## 📧 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the setup guides in each directory
3. Check Firebase Console for connection status

---

**Happy IoT Building! 🚀**

