# Hardware Integration Guide

## Overview

This guide describes the hardware components, wiring, and communication protocols for the Smart Drainage Monitoring System.

## Hardware Components

### 1. ESP32 Development Board (Main Controller)
- **Model**: ESP32-WROOM-32 or ESP32-DevKitC
- **Role**: Main controller reading sensors and controlling actuators
- **Communication**: WiFi (MQTT/HTTP) to backend
- **GPIO Allocation**:
  - GPIO 23: Ultrasonic Trigger
  - GPIO 22: Ultrasonic Echo
  - GPIO 21: Flow Sensor Pulse Input
  - GPIO 19: MG996R Servo PWM
  - GPIO 18: SG90 Servo PWM
  - GPIO 5: Status LED
  - GPIO 4: Button (Manual Override)

### 2. Ultrasonic Sensor (HC-SR04)
- **Purpose**: Measure waste level in collection chamber
- **Mounting**: Top of chamber, facing downward
- **Specifications**:
  - Range: 2cm - 400cm
  - Accuracy: ±3mm
  - Operating Voltage: 5V
- **Wiring**:
  - VCC → 5V
  - GND → GND
  - Trig → GPIO 23
  - Echo → GPIO 22 (via voltage divider to 3.3V)

### 3. Flow Sensor (YF-S201)
- **Purpose**: Monitor water flow rate in drainage pipe
- **Installation**: Inline in drainage outlet pipe
- **Specifications**:
  - Flow Range: 1-30 L/min
  - Working Pressure: <1.75 MPa
  - Pulse Output: ~450 pulses/liter (calibrate per unit)
- **Wiring**:
  - Red → 5V
  - Black → GND
  - Yellow → GPIO 21 (with pull-up resistor)

### 4. Camera Module
- **Options**:
  - ESP32-CAM (low cost, limited AI)
  - Raspberry Pi Camera Module + Pi Zero (recommended for AI)
  - USB Webcam + Raspberry Pi 4
  - IP Camera (RTSP/HTTP stream)
- **Recommended**: Raspberry Pi 4 + Camera Module v2
  - Resolution: 640x480 @ 15fps (configurable)
  - Night Vision: IR LEDs for 24/7 operation
  - Mounting: Overlooking drainage channel inlet

### 5. Servo Motors

#### MG996R (Main Rake Mechanism)
- **Torque**: 15 kg/cm @ 6V
- **Range**: 180°
- **Pulse Width**: 500-2500 µs
- **Mounting**: Drives mechanical rake/pusher arm
- **Wiring**: PWM → GPIO 19, VCC → 6V, GND → GND

#### SG90 (Bypass Valve)
- **Torque**: 1.8 kg/cm @ 4.8V
- **Range**: 180°
- **Pulse Width**: 500-2400 µs
- **Mounting**: Controls bypass valve actuator
- **Wiring**: PWM → GPIO 18, VCC → 5V, GND → GND

### 6. Power Supply
- **Main**: 12V/5A DC (solar + battery backup recommended)
- **ESP32**: 3.3V via onboard regulator
- **Servos**: 6V (MG996R) and 5V (SG90) via BEC/UBEC
- **Camera/Raspberry Pi**: 5V/3A via USB-C

## Communication Protocol

### ESP32 → Backend (HTTP/JSON)

#### Sensor Readings (Every 2 seconds)
```json
POST /api/sensors/ultrasonic
{
  "device_id": "ESP32-DRAINAGE-001",
  "distance_cm": 25.4,
  "fill_percentage": 49.2,
  "remaining_capacity_cm": 20.4,
  "chamber_status": "filling",
  "sensor_status": "online"
}

POST /api/sensors/flow
{
  "device_id": "ESP32-DRAINAGE-001",
  "pulse_count": 125430,
  "flow_rate_lpm": 12.5,
  "total_volume_l": 278.9,
  "flow_status": "normal",
  "sensor_status": "online",
  "conversion_factor": 450
}
```

#### ESP32 Status (Every 10 seconds)
```json
POST /api/sensors/esp32
{
  "device_id": "ESP32-DRAINAGE-001",
  "connection_status": "connected",
  "wifi_connected": true,
  "wifi_rssi": -48,
  "uptime_seconds": 3600,
  "free_heap": 185000,
  "sensor_communication": {
    "ultrasonic": "online",
    "flow": "online"
  },
  "controller_errors": [],
  "firmware_version": "2.1.0"
}
```

### Backend → ESP32 (Commands)

#### Mechanical Trigger
```json
POST http://esp32.local/api/mechanical/trigger
{
  "component_id": "servo_mg996r_1",
  "operation_type": "manual_trigger",
  "target_position": 90
}
```

### Camera → AI Service

#### Frame Upload (Every 5 seconds)
```bash
POST http://ai-server:8001/detect
Content-Type: multipart/form-data
frame_id: "frame-12345"
image: <binary JPEG data>
```

### AI Service → Backend

#### Detection Results
```json
POST /api/ai/detection
{
  "frame_id": "frame-12345",
  "detections": [
    {
      "class_id": 0,
      "class_name": "plastic_bottle",
      "confidence": 0.92,
      "bbox": [0.2, 0.3, 0.25, 0.3]
    }
  ],
  "accumulation_level": "moderate",
  "confidence": 0.85,
  "processing_time_ms": 48,
  "model_version": "yolov8n-drainage-v1.2"
}
```

## Calibration Procedures

### Flow Sensor Calibration
1. Fill known volume container (e.g., 10L bucket)
2. Count pulses during fill
3. Calculate: `pulses_per_liter = total_pulses / volume_liters`
4. Update `conversion_factor` in flow sensor config
5. Typical YF-S201: 450 pulses/L (verify per unit)

### Ultrasonic Calibration
1. Measure actual chamber height: `CHAMBER_HEIGHT_CM`
2. Measure sensor mount height from chamber bottom: `MOUNT_HEIGHT_CM`
3. Test at known fill levels (empty, 25%, 50%, 75%, 100%)
4. Verify: `fill% = ((MOUNT_HEIGHT - distance) / CHAMBER_HEIGHT) * 100`
5. Adjust mount height in firmware if needed

### Servo Calibration
1. **MG996R (Rake)**:
   - 0° = Retracted position
   - 90° = Mid extension
   - 180° = Fully extended (push position)
   - Test mechanical limits, adjust pulse widths

2. **SG90 (Bypass Valve)**:
   - 0° = Valve closed
   - 90° = Valve partially open
   - 180° = Valve fully open
   - Verify water flow at each position

## Firmware Development (ESP32)

### Required Libraries
```cpp
// Arduino IDE / PlatformIO
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <ESP32Servo.h>
```

### Key Functions
```cpp
// Ultrasonic reading
float readUltrasonic() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  float duration = pulseIn(ECHO_PIN, HIGH);
  return duration * 0.0343 / 2; // cm
}

// Flow sensor interrupt
volatile unsigned long pulseCount = 0;
void IRAM_ATTR flowPulse() { pulseCount++; }

// Servo control
Servo mg996r, sg90;
mg996r.write(position);  // 0-180
sg90.write(position);    // 0-180
```

### Data Transmission
```cpp
void sendSensorData() {
  HTTPClient http;
  http.begin("http://backend:3001/api/sensors/ultrasonic");
  http.addHeader("Content-Type", "application/json");
  
  String json = createUltrasonicJSON();
  int httpCode = http.POST(json);
  http.end();
}
```

## Network Configuration

### WiFi Credentials
```cpp
const char* ssid = "DrainageNet";
const char* password = "secure_password";
```

### Static IP (Recommended)
```
ESP32: 192.168.1.100
Camera: 192.168.1.101
AI Server: 192.168.1.102
Backend: 192.168.1.10
```

### MQTT Alternative (Optional)
```
Broker: mqtt://192.168.1.10:1883
Topics:
  - drainage/sensors/ultrasonic
  - drainage/sensors/flow
  - drainage/esp32/status
  - drainage/mechanical/command
```

## Safety Considerations

### Mechanical Operation Safety
1. **Physical Guards**: Install protective covers on moving parts
2. **Emergency Stop**: Hardware button cuts servo power
3. **Position Limits**: Software and hardware end-stops
4. **Force Detection**: Current monitoring on servo lines
5. **Confirmation Required**: All manual operations need dashboard confirmation

### Electrical Safety
- Use isolated power supplies
- Proper grounding for all metal enclosures
- Waterproof connectors (IP67) for outdoor sensors
- Surge protection on power inputs
- Fuse protection on servo power lines

### Environmental Protection
- Conformal coating on PCBs
- Silicone sealant on sensor connections
- UV-resistant cable glands
- Temperature rating: -20°C to +60°C

## Maintenance Schedule

| Component | Interval | Action |
|-----------|----------|--------|
| Ultrasonic sensor | Monthly | Clean transducer face |
| Flow sensor | Monthly | Check for debris, verify calibration |
| Camera lens | Weekly | Clean with lens cloth |
| MG996R Servo | Quarterly | Lubricate gears, check torque |
| SG90 Servo | Quarterly | Check for wear |
| Chamber | As needed | Empty when >75% full |
| Primary Filter | Weekly | Inspect, clean if >60% |
| Secondary Filter | Bi-weekly | Inspect, clean if >60% |
| Battery backup | Monthly | Test voltage, replace annually |

## Troubleshooting

### Common Issues

| Symptom | Cause | Solution |
|---------|-------|----------|
| Ultrasonic reads 0cm | Wiring loose, sensor faulty | Check connections, replace sensor |
| Flow rate always 0 | Sensor not powered, wrong pin | Verify 5V, check interrupt pin |
| Servo jitters | Insufficient power | Use dedicated BEC, check wiring |
| Camera offline | WiFi disconnected, Pi crashed | Check power, restart Pi |
| AI detection fails | Model not loaded, wrong path | Verify model path, check logs |
| ESP32 disconnects | WiFi unstable, power issues | Improve antenna, check power supply |

## Firmware Update Procedure

1. **OTA Update** (preferred):
   ```bash
   # Backend triggers OTA
   POST /api/devices/ESP32-DRAINAGE-001/ota
   { "firmware_url": "http://server/firmware.bin" }
   ```

2. **Serial Update** (fallback):
   - Connect ESP32 via USB
   - Use esptool or Arduino IDE
   - Flash new firmware binary

3. **Verification**:
   - Check firmware version in dashboard
   - Verify all sensors reporting
   - Test mechanical operations

## Bill of Materials (BOM)

| Qty | Component | Est. Cost |
|-----|-----------|-----------|
| 1 | ESP32 DevKit | $8 |
| 1 | HC-SR04 Ultrasonic | $2 |
| 1 | YF-S201 Flow Sensor | $12 |
| 1 | Raspberry Pi 4 4GB | $55 |
| 1 | Pi Camera Module v2 | $25 |
| 1 | MG996R Servo | $12 |
| 1 | SG90 Servo | $3 |
| 1 | 12V/5A Power Supply | $15 |
| 1 | 6V BEC (for MG996R) | $8 |
| 1 | 5V UBEC (for SG90/Pi) | $8 |
| 1 | Solar Panel 20W + Battery | $45 |
| Misc | Wiring, connectors, enclosure | $30 |
| **Total** | | **~$223** |

---

*Last Updated: December 2024*
*Version: 1.0*