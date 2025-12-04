# Arduino/ESP32 Setup Guide

## Hardware Requirements

- **ESP32** or **ESP8266** development board
- **DHT22** or **DHT11** temperature/humidity sensor
- **Soil Moisture Sensor** (optional, analog sensor)
- Jumper wires
- Breadboard (optional)

## Pin Connections

- **DHT Sensor**: Connect to GPIO 4 (configured in code)
  - VCC → 3.3V
  - GND → GND
  - DATA → GPIO 4
  
- **Soil Moisture Sensor**: Connect to GPIO 34 (ESP32) or A0 (ESP8266)
  - VCC → 3.3V or 5V
  - GND → GND
  - SIG → GPIO 34 (ESP32) or A0 (ESP8266)

## Software Setup

### 1. Install Arduino IDE

Download and install Arduino IDE from: https://www.arduino.cc/en/software

### 2. Install Board Support

**For ESP32:**
1. Go to `File > Preferences`
2. Add this URL to "Additional Board Manager URLs":
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Go to `Tools > Board > Boards Manager`
4. Search for "ESP32" and install "esp32 by Espressif Systems"

**For ESP8266:**
1. Add this URL: `http://arduino.esp8266.com/stable/package_esp8266com_index.json`
2. Install "esp8266 by ESP8266 Community"

### 3. Install Required Libraries

Open `Tools > Manage Libraries` and install:

1. **FirebaseESP32** (by Mobizt) - for ESP32
   OR **FirebaseESP8266** (by Mobizt) - for ESP8266

2. **DHT sensor library** (by Adafruit)
   - Also install "Adafruit Unified Sensor" (dependency)

### 4. Configure the Sketch

Open `iot_sensor_firebase.ino` and update these values:

```cpp
// WiFi Configuration
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Firebase Configuration
#define FIREBASE_HOST "YOUR_PROJECT_ID.firebaseio.com"
#define FIREBASE_PROJECT_ID "YOUR_PROJECT_ID"
#define FIREBASE_API_KEY "YOUR_API_KEY"
#define FIREBASE_AUTH "YOUR_AUTH_TOKEN"  // Optional for development

// Device ID
#define DEVICE_ID "ESP32_001"
```

### 5. Upload the Code

1. Select your board: `Tools > Board > ESP32 Dev Module` (or ESP8266)
2. Select the correct port: `Tools > Port`
3. Click "Upload" button

### 6. Monitor Serial Output

Open Serial Monitor (`Tools > Serial Monitor`) at 115200 baud to see:
- WiFi connection status
- Sensor readings
- Firebase transmission status

## Troubleshooting

- **WiFi connection fails**: Check SSID and password are correct
- **Firebase errors**: Verify your Firebase configuration values
- **Sensor readings are NaN**: Check wiring and sensor type (DHT11 vs DHT22)
- **Compilation errors**: Ensure all libraries are installed correctly

## Data Structure

The Arduino sends data to Firebase with this structure:

```json
{
  "deviceId": "ESP32_001",
  "timestamp": 1234567890,
  "sensorType": "temperature",
  "value": 25.5
}
```

Data is stored in two locations:
- `/devices/{DEVICE_ID}/latest/{sensorType}` - Latest reading (for real-time display)
- `/sensor_data/{timestamp}_{sensorType}` - Historical data (for charts)

