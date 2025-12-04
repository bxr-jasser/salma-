# Firebase Setup Guide

This project uses **Firebase Realtime Database** for storing and retrieving IoT sensor data in real-time.

## Step-by-Step Firebase Configuration

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter a project name (e.g., "IoT-Sensor-Dashboard")
4. Follow the setup wizard:
   - Disable Google Analytics (optional, not needed for this project)
   - Click **"Create project"**

### 2. Enable Realtime Database

1. In your Firebase project, go to **"Build" > "Realtime Database"** in the left sidebar
2. Click **"Create Database"**
3. Choose your database location (select the closest to your users)
4. **Start in test mode** for development (we'll configure security rules next)
5. Click **"Enable"**

### 3. Get Firebase Configuration Values

You'll need these values for both Arduino and Web Dashboard:

#### For Arduino (Realtime Database):

1. Go to **"Build" > "Realtime Database"**
2. Click on the database URL at the top (e.g., `https://your-project-id-default-rtdb.firebaseio.com/`)
3. Copy the hostname part: `your-project-id-default-rtdb.firebaseio.com`

#### For Web Dashboard:

1. Go to **"Project Settings"** (gear icon next to "Project Overview")
2. Scroll down to **"Your apps"** section
3. Click the **Web icon** (`</>`) to add a web app
4. Register the app with a nickname (e.g., "IoT Dashboard")
5. **Copy the `firebaseConfig` object** - you'll need this for the frontend

The config looks like:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project-default-rtdb.firebaseio.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 4. Configure Database Security Rules

For **development** (allows read/write access - **NOT for production**):

1. Go to **"Build" > "Realtime Database" > "Rules"** tab
2. Replace the rules with:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

3. Click **"Publish"**

⚠️ **Warning**: These rules allow anyone to read/write. For production, implement proper authentication.

### 5. (Optional) Enable Authentication for Production

For a more secure setup:

1. Go to **"Build" > "Authentication"**
2. Click **"Get started"**
3. Enable **"Anonymous"** or **"Email/Password"** sign-in
4. Update security rules to require authentication:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

### 6. Database Structure

Your data will be stored in this structure:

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

## Configuration Values Summary

### Arduino Configuration

Update these in `arduino/iot_sensor_firebase.ino`:

```cpp
#define FIREBASE_HOST "your-project-id-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH ""  // Leave empty for public access during development
```

### Web Dashboard Configuration

Update `web-dashboard/src/services/firebase.js` with your `firebaseConfig` object.

## Testing Your Setup

1. Upload the Arduino code and check Serial Monitor for connection status
2. Open Firebase Console > Realtime Database
3. You should see data appearing in real-time under `/devices/ESP32_001/latest/`
4. The web dashboard will automatically connect and display this data

## Troubleshooting

- **"Permission denied" errors**: Check your security rules allow read/write
- **Connection timeout**: Verify FIREBASE_HOST is correct (no `https://` prefix)
- **No data appearing**: Check Arduino Serial Monitor for error messages
- **Web dashboard not connecting**: Verify firebaseConfig object is correct

