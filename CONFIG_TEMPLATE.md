# Configuration Template

Use this template to keep track of your configuration values before setting up the project.

## WiFi Configuration (for Arduino)

```
SSID: _______________________
Password: _______________________
```

## Firebase Configuration

### For Arduino (`arduino/iot_sensor_firebase.ino`)

```
FIREBASE_HOST: your-project-id-default-rtdb.firebaseio.com
FIREBASE_AUTH: (leave empty "" for development)
DEVICE_ID: ESP32_001
```

### For Web Dashboard (`web-dashboard/src/services/firebase.js`)

Replace the `firebaseConfig` object with:

```javascript
const firebaseConfig = {
  apiKey: "_______________________",
  authDomain: "_______________________.firebaseapp.com",
  databaseURL: "https://_______________________-default-rtdb.firebaseio.com",
  projectId: "_______________________",
  storageBucket: "_______________________.appspot.com",
  messagingSenderId: "_______________________",
  appId: "_______________________"
};
```

## Device ID

Make sure the device ID matches in both places:

- Arduino: `DEVICE_ID` in `iot_sensor_firebase.ino`
- Dashboard: `DEVICE_ID` in `web-dashboard/src/pages/Dashboard.jsx`

```
Device ID: ESP32_001
```

## Quick Checklist

- [ ] Firebase project created
- [ ] Realtime Database enabled
- [ ] Security rules configured (open for development)
- [ ] WiFi credentials added to Arduino code
- [ ] Firebase host added to Arduino code
- [ ] Firebase config added to web dashboard
- [ ] Device ID matches in both Arduino and dashboard
- [ ] Arduino libraries installed
- [ ] Node.js dependencies installed (`npm install` in web-dashboard)

## Where to Find Firebase Values

1. **FIREBASE_HOST** (Arduino):
   - Firebase Console > Realtime Database
   - Copy the database URL
   - Remove `https://` and trailing `/`
   - Example: `my-project-default-rtdb.firebaseio.com`

2. **firebaseConfig** (Web Dashboard):
   - Firebase Console > Project Settings (gear icon)
   - Scroll to "Your apps" section
   - Click Web icon (`</>`) if you haven't added a web app
   - Copy the entire `firebaseConfig` object

