# Project Structure Overview

## Complete File Tree

```
salma/
│
├── 📄 README.md                      # Main project documentation
├── 📄 FIREBASE_SETUP.md              # Firebase configuration guide
├── 📄 CONFIG_TEMPLATE.md             # Configuration checklist template
├── 📄 PROJECT_STRUCTURE.md           # This file
│
├── 📁 arduino/                       # Arduino/ESP32 Code
│   ├── 📄 iot_sensor_firebase.ino    # Main Arduino sketch
│   └── 📄 README.md                  # Arduino setup instructions
│
└── 📁 web-dashboard/                 # React Web Dashboard
    ├── 📄 package.json               # Node.js dependencies
    ├── 📄 vite.config.js             # Vite configuration
    ├── 📄 tailwind.config.js         # Tailwind CSS configuration
    ├── 📄 postcss.config.js          # PostCSS configuration
    ├── 📄 index.html                 # HTML entry point
    │
    └── 📁 src/
        ├── 📄 main.jsx               # React entry point
        ├── 📄 App.jsx                # Root component
        ├── 📄 index.css              # Global styles with Tailwind
        │
        ├── 📁 components/            # Reusable UI components
        │   ├── 📄 StatCard.jsx       # Summary statistics cards
        │   ├── 📄 RealTimeChart.jsx  # Real-time line charts (Recharts)
        │   ├── 📄 DataTable.jsx      # Sensor readings table
        │   ├── 📄 LoadingSpinner.jsx # Loading state component
        │   └── 📄 ErrorAlert.jsx     # Error display component
        │
        ├── 📁 pages/                 # Page components
        │   └── 📄 Dashboard.jsx      # Main dashboard page
        │
        └── 📁 services/              # External services
            └── 📄 firebase.js        # Firebase configuration & helpers
```

## Key Files Explained

### Arduino Files

- **`arduino/iot_sensor_firebase.ino`**: Main Arduino sketch that:
  - Reads sensor data (temperature, humidity, soil moisture)
  - Connects to WiFi
  - Sends data to Firebase Realtime Database
  - Includes clear configuration section for WiFi and Firebase

### Web Dashboard Files

- **`web-dashboard/src/pages/Dashboard.jsx`**: Main dashboard component that:
  - Subscribes to Firebase real-time updates
  - Displays stat cards, charts, and data table
  - Handles loading and error states

- **`web-dashboard/src/services/firebase.js`**: Firebase integration that:
  - Initializes Firebase connection
  - Provides real-time subscription functions
  - Formats sensor data for display

- **`web-dashboard/src/components/`**: Reusable UI components:
  - `StatCard.jsx`: Displays current sensor values with status indicators
  - `RealTimeChart.jsx`: Shows sensor data over time with Recharts
  - `DataTable.jsx`: Lists recent sensor readings in a table

### Documentation Files

- **`README.md`**: Complete setup guide with quick start instructions
- **`FIREBASE_SETUP.md`**: Detailed Firebase configuration steps
- **`CONFIG_TEMPLATE.md`**: Checklist for configuration values
- **`arduino/README.md`**: Arduino-specific setup instructions

## Data Flow

```
Arduino/ESP32
    │
    ├── Reads sensors (DHT22, Soil Moisture)
    │
    └── Sends to Firebase Realtime Database
            │
            ├── /devices/{deviceId}/latest/{sensorType}
            │   └── Latest readings (for real-time display)
            │
            └── /sensor_data/{timestamp}_{sensorType}
                └── Historical data (for charts)

Web Dashboard
    │
    ├── Subscribes to Firebase (real-time listeners)
    │
    ├── Updates Stat Cards (latest values)
    │
    ├── Updates Charts (historical data)
    │
    └── Updates Data Table (recent readings)
```

## Technology Stack

### Hardware
- ESP32 or ESP8266
- DHT22/DHT11 (Temperature/Humidity)
- Soil Moisture Sensor (Analog)

### Backend/Cloud
- Firebase Realtime Database
- Firebase JavaScript SDK

### Frontend
- React 18
- Vite (Build tool)
- Tailwind CSS (Styling)
- Recharts (Data visualization)
- date-fns (Date formatting)

### Arduino Libraries
- FirebaseESP32 / FirebaseESP8266
- DHT sensor library (Adafruit)
- WiFi (built-in)

## Getting Started

1. **Set up Firebase**: Follow `FIREBASE_SETUP.md`
2. **Configure Arduino**: Follow `arduino/README.md`
3. **Set up Dashboard**: Follow main `README.md` → Web Dashboard Setup
4. **Connect everything**: Use `CONFIG_TEMPLATE.md` as a checklist

## Next Steps

After basic setup works, you can:
- Add more sensor types
- Customize dashboard appearance
- Add authentication
- Deploy dashboard to hosting (Vercel, Netlify, etc.)
- Set up alerts/notifications
- Add data export features

