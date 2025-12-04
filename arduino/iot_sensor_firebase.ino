/*
 * IoT Sensor Data Logger to Firebase Realtime Database
 * 
 * This sketch reads sensor data and sends it to Firebase Realtime Database in real-time.
 * Compatible with ESP32 or ESP8266 with WiFi capability.
 * 
 * Required Libraries:
 * - FirebaseESP32 (for ESP32) or FirebaseESP8266 (for ESP8266) - install via Library Manager
 * - WiFi (built-in)
 * - DHT sensor library (for temperature/humidity - install "DHT sensor library" by Adafruit)
 * 
 * Hardware Setup:
 * - ESP32 or ESP8266 board
 * - DHT22 or DHT11 sensor connected to pin 4 (temperature/humidity)
 * - Optional: Soil moisture sensor connected to pin 34 (ESP32) or A0 (ESP8266)
 */

#include <WiFi.h>
#include <FirebaseESP32.h>  // Use FirebaseESP8266.h for ESP8266
#include <DHT.h>

// ==================== CONFIGURATION ====================
// WiFi Credentials - REPLACE WITH YOUR VALUES
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// Firebase Configuration - REPLACE WITH YOUR VALUES
// Get FIREBASE_HOST from Firebase Console > Realtime Database > Database URL
// Example: "your-project-id-default-rtdb.firebaseio.com" (NO https:// prefix)
#define FIREBASE_HOST "YOUR_PROJECT_ID-default-rtdb.firebaseio.com"

// Firebase Authentication (optional for development)
// Leave empty ("") for public access during development (requires open security rules)
// For production, set up authentication and use a token here
#define FIREBASE_AUTH ""  // Leave empty for development, or set your auth token

// Device Configuration
#define DEVICE_ID "ESP32_001"  // Unique identifier for this device
#define SENDING_INTERVAL 5000  // Send data every 5 seconds (5000 milliseconds)

// Sensor Pins
#define DHTPIN 4        // DHT sensor connected to GPIO 4
#define DHTTYPE DHT22   // DHT22 (AM2302) - change to DHT11 if using that sensor
#define MOISTURE_PIN 34 // Soil moisture sensor (ESP32) - use A0 for ESP8266

// ==================== INITIALIZATION ====================

// Initialize DHT sensor
DHT dht(DHTPIN, DHTTYPE);

// Initialize Firebase
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// ==================== SETUP ====================

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n=== IoT Sensor Firebase Logger ===");
  
  // Initialize sensors
  dht.begin();
  pinMode(MOISTURE_PIN, INPUT);
  
  // Connect to WiFi
  connectToWiFi();
  
  // Configure Firebase
  setupFirebase();
  
  Serial.println("Setup complete! Starting data transmission...\n");
}

// ==================== MAIN LOOP ====================

void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    connectToWiFi();
  }
  
  // Read sensor data
  float temperature = dht.readTemperature();      // Celsius
  float humidity = dht.readHumidity();            // Percentage
  int moistureValue = analogRead(MOISTURE_PIN);   // 0-4095 (ESP32) or 0-1023 (ESP8266)
  
  // Convert moisture to percentage (calibrate based on your sensor)
  // Adjust these values based on your sensor calibration
  int moisturePercent = map(moistureValue, 0, 4095, 100, 0);  // Inverted: 0=dry, 100=wet
  
  // Check if readings are valid
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Failed to read from DHT sensor!");
    delay(2000);
    return;
  }
  
  // Get current timestamp
  unsigned long timestamp = getUnixTimestamp();
  
  // Send temperature reading
  sendSensorData("temperature", temperature, timestamp);
  
  // Send humidity reading
  sendSensorData("humidity", humidity, timestamp);
  
  // Send soil moisture reading
  sendSensorData("soil_moisture", moisturePercent, timestamp);
  
  // Print to Serial for debugging
  Serial.print("Temperature: ");
  Serial.print(temperature);
  Serial.print("°C, Humidity: ");
  Serial.print(humidity);
  Serial.print("%, Moisture: ");
  Serial.print(moisturePercent);
  Serial.println("%");
  
  // Wait before next reading
  delay(SENDING_INTERVAL);
}

// ==================== FUNCTIONS ====================

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi connection failed!");
    Serial.println("Please check your credentials and try again.");
  }
}

void setupFirebase() {
  Serial.println("Configuring Firebase...");
  
  // Configure Firebase host and auth
  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;
  
  // Initialize Firebase
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  // Set database read timeout to 1 minute
  Firebase.setReadTimeout(fbdo, 1000 * 60);
  
  // Set size limit for JSON payload
  Firebase.setwriteSizeLimit(fbdo, "tiny");
  
  Serial.println("Firebase configured!");
}

void sendSensorData(String sensorType, float value, unsigned long timestamp) {
  // Create JSON structure for Firestore
  // Using Firebase Realtime Database structure for simplicity
  
  String path = "/sensor_data/" + String(timestamp) + "_" + sensorType;
  
  FirebaseJson json;
  json.set("deviceId", DEVICE_ID);
  json.set("timestamp", timestamp);
  json.set("sensorType", sensorType);
  json.set("value", value);
  
  // Also create a separate path for latest readings (easier for dashboard to query)
  String latestPath = "/devices/" + String(DEVICE_ID) + "/latest/" + sensorType;
  
  // Send to Firebase Realtime Database
  if (Firebase.setJSON(fbdo, latestPath, json)) {
    Serial.print("✓ Sent " + sensorType + ": ");
    Serial.println(value);
  } else {
    Serial.print("✗ Failed to send " + sensorType + ": ");
    Serial.println(fbdo.errorReason());
  }
  
  // Store historical data
  if (Firebase.setJSON(fbdo, path, json)) {
    // Success - data stored
  } else {
    Serial.print("Warning: Failed to store historical data for " + sensorType + ": ");
    Serial.println(fbdo.errorReason());
  }
}

unsigned long getUnixTimestamp() {
  // Note: For accurate timestamps, you should use NTP (Network Time Protocol)
  // This is a simple implementation using millis()
  // For production, add NTP client library
  
  // Return current time in seconds (Unix timestamp)
  // This is approximate - add NTP for accurate timestamps
  return millis() / 1000;
  
  // TODO: Implement NTP for accurate timestamps:
  // #include <NTPClient.h>
  // #include <WiFiUdp.h>
  // Then use NTPClient to get real Unix timestamp
}

