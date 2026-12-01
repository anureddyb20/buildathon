# API Reference

## Base URL
```
Development: http://localhost:3000/api
Production:  https://api.yourdomain.com/api
```

## Authentication
Currently using demo mode without authentication. For production, implement JWT Bearer tokens:
```
Authorization: Bearer <token>
```

## WebSocket Connection
```
Development: ws://localhost:3000
Production:  wss://api.yourdomain.com
```

### Socket Events (Client → Server)
| Event | Payload | Description |
|-------|---------|-------------|
| `demo:request_data` | `{}` | Request current demo data snapshot |
| `demo:toggle` | `{ enabled: boolean }` | Enable/disable demo mode |
| `mechanical:trigger` | `{ componentId, operationType }` | Trigger mechanical operation |
| `alert:acknowledge` | `{ alertId }` | Acknowledge an alert |
| `alert:resolve` | `{ alertId }` | Resolve an alert |
| `chamber:confirm_emptied` | `{}` | Confirm chamber emptying |
| `settings:update` | `{ ...settings }` | Update system settings |

### Socket Events (Server → Client)
| Event | Payload | Description |
|-------|---------|-------------|
| `sensor:ultrasonic` | `UltrasonicReading` | Real-time ultrasonic data |
| `sensor:flow` | `FlowReading` | Real-time flow data |
| `esp32:status` | `ESP32Status` | Controller status |
| `camera:frame` | `CameraFrame` | New camera frame |
| `camera:status` | `CameraStatus` | Camera connection status |
| `ai:detection` | `AIDetection` | AI detection results |
| `ai:status` | `AIModelStatus` | AI model status |
| `waste:accumulation` | `WasteAccumulationEvent` | Waste accumulation analysis |
| `overloading:detected` | `OverloadingDetection` | Overloading event |
| `filter:status` | `FilterStatusData` | Filter status update |
| `mechanical:status` | `MechanicalComponent` | Mechanical component status |
| `mechanical:operation` | `MechanicalOperation` | Operation completed |
| `chamber:status` | `ChamberData` | Chamber status |
| `alert:new` | `SystemAlert` | New alert created |
| `alert:updated` | `SystemAlert` | Alert status changed |
| `system:health` | `SystemHealth` | System health update |
| `settings:updated` | `Partial<SystemSettings>` | Settings changed |

---

## REST Endpoints

### Sensors

#### Submit Ultrasonic Reading
```http
POST /api/sensors/ultrasonic
Content-Type: application/json

{
  "device_id": "ESP32-DRAINAGE-001",
  "distance_cm": 25.4,
  "fill_percentage": 49.2,
  "remaining_capacity_cm": 20.4,
  "chamber_status": "filling",
  "sensor_status": "online",
  "is_demo": true
}
```

**Response**: `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "ultra-123...",
    "timestamp": "2024-12-01T10:30:00.000Z",
    ...
  }
}
```

#### Get Ultrasonic History
```http
GET /api/sensors/ultrasonic?limit=100&offset=0
```

**Response**: `200 OK`
```json
{
  "success": true,
  "data": [...],
  "total": 5000
}
```

#### Get Latest Ultrasonic Reading
```http
GET /api/sensors/ultrasonic/latest
```

#### Submit Flow Reading
```http
POST /api/sensors/flow
Content-Type: application/json

{
  "device_id": "ESP32-DRAINAGE-001",
  "pulse_count": 125430,
  "flow_rate_lpm": 12.5,
  "total_volume_l": 278.9,
  "flow_status": "normal",
  "sensor_status": "online",
  "conversion_factor": 450,
  "is_demo": true
}
```

#### Get Flow History
```http
GET /api/sensors/flow?limit=100&offset=0
```

#### Get Latest Flow Reading
```http
GET /api/sensors/flow/latest
```

#### Submit ESP32 Status
```http
POST /api/sensors/esp32
Content-Type: application/json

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

#### Get ESP32 Status
```http
GET /api/sensors/esp32
GET /api/sensors/esp32/:deviceId
```

---

### Camera

#### Submit Camera Frame
```http
POST /api/camera/frame
Content-Type: application/json

{
  "camera_id": "CAM-DRAINAGE-001",
  "image_url": "http://camera.local/snapshot.jpg",
  "width": 640,
  "height": 480,
  "camera_status": "connected",
  "is_demo": true
}
```

#### Get Latest Frame
```http
GET /api/camera/frame/latest
```

#### Submit Camera Status
```http
POST /api/camera/status
Content-Type: application/json

{
  "camera_id": "CAM-DRAINAGE-001",
  "connection_status": "connected",
  "stream_url": "http://camera.local:8080/stream",
  "last_frame": "2024-12-01T10:30:00.000Z",
  "fps": 15,
  "resolution": "640x480",
  "error_message": null
}
```

#### Get Camera Status
```http
GET /api/camera/status
GET /api/camera/status/:cameraId
```

---

### AI Detection

#### Submit AI Detection
```http
POST /api/ai/detection
Content-Type: application/json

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

#### Get AI Detections
```http
GET /api/ai/detection?limit=100&offset=0
```

#### Get Latest Detection
```http
GET /api/ai/detection/latest
```

#### Submit AI Model Status
```http
POST /api/ai/status
Content-Type: application/json

{
  "model_id": "yolov8n-drainage-v1.2",
  "connection_status": "connected",
  "model_version": "1.2.0",
  "classes": ["plastic_bottle", "leaves", ...],
  "last_inference": "2024-12-01T10:30:00.000Z",
  "avg_inference_time_ms": 52,
  "error_message": null
}
```

#### Submit Waste Accumulation Event
```http
POST /api/ai/waste-accumulation
Content-Type: application/json

{
  "accumulation_level": "high",
  "current_flow_rate": 5.2,
  "previous_flow_rate": 12.5,
  "flow_change_percent": -58.4,
  "ai_detection_id": "ai-123...",
  "blockage_risk": "high",
  "recommended_action": "Schedule mechanical cleaning cycle",
  "sensor_validation": true,
  "persistence_check": true
}
```

#### Submit Overloading Detection
```http
POST /api/ai/overloading
Content-Type: application/json

{
  "camera_frame_id": "frame-12345",
  "ai_detection_id": "ai-123...",
  "accumulation_level": "overloading",
  "detected_categories": ["plastic_bottle", "solid_debris", "leaves"],
  "max_confidence": 0.95,
  "flow_rate_at_detection": 1.2,
  "is_confirmed": true
}
```

#### Acknowledge Overloading
```http
PATCH /api/ai/overloading/:id/acknowledge
```

#### Resolve Overloading
```http
PATCH /api/ai/overloading/:id/resolve
```

---

### Mechanical

#### Submit Component Status
```http
POST /api/mechanical/component
Content-Type: application/json

{
  "component_id": "servo_mg996r_1",
  "name": "Main Rake Servo (MG996R)",
  "type": "servo_mg996r",
  "status": "idle",
  "current_position": 0,
  "target_position": null,
  "total_cycles": 1247,
  "last_operation": "2024-12-01T10:25:00.000Z",
  "fault_message": null
}
```

#### Get Components
```http
GET /api/mechanical/components
GET /api/mechanical/components/:componentId
```

#### Submit Mechanical Operation
```http
POST /api/mechanical/operation
Content-Type: application/json

{
  "component_id": "servo_mg996r_1",
  "operation_type": "auto_cycle",
  "status": "completed",
  "duration_ms": 3200,
  "error_message": null,
  "initiated_by": "system"
}
```

#### Get Operations History
```http
GET /api/mechanical/operations?limit=100
```

#### Trigger Mechanical Operation
```http
POST /api/mechanical/trigger
Content-Type: application/json

{
  "component_id": "servo_mg996r_1",
  "operation_type": "manual_trigger"
}
```

**Operation Types**: `auto_cycle`, `manual_trigger`, `maintenance`, `emergency`

---

### Chamber

#### Submit Chamber Status
```http
POST /api/chamber/status
Content-Type: application/json

{
  "chamber_id": "CHAMBER-001",
  "ultrasonic_reading": { ... },
  "capacity_liters": 25,
  "current_volume_liters": 12.3,
  "fill_percentage": 49.2,
  "condition": "filling",
  "last_emptied": "2024-11-28T14:00:00.000Z",
  "cleaning_required": false,
  "manual_removal_confirmed": false
}
```

#### Get Chamber Status
```http
GET /api/chamber/status
GET /api/chamber/status/:chamberId
```

#### Submit Chamber History
```http
POST /api/chamber/history
Content-Type: application/json

{
  "chamber_id": "CHAMBER-001",
  "fill_percentage": 49.2,
  "action": "filled",
  "volume_liters": 12.3
}
```

#### Get Chamber History
```http
GET /api/chamber/history?limit=100
```

#### Confirm Chamber Emptied
```http
POST /api/chamber/confirm-emptied
Content-Type: application/json

{
  "chamber_id": "CHAMBER-001"
}
```

---

### Alerts

#### Create Alert
```http
POST /api/alerts
Content-Type: application/json

{
  "title": "Chamber Nearly Full",
  "description": "Waste collection chamber at 82% capacity",
  "severity": "warning",
  "source_component": "ultrasonic_sensor",
  "source_id": "ultra-001",
  "metadata": { "fill_percentage": 82 }
}
```

**Severities**: `info`, `warning`, `critical`

#### Get Alerts
```http
GET /api/alerts?limit=50&offset=0&severity=critical&status=active&component=ultrasonic_sensor
```

#### Get Alert Stats
```http
GET /api/alerts/stats
```

#### Get Single Alert
```http
GET /api/alerts/:id
```

#### Acknowledge Alert
```http
PATCH /api/alerts/:id/acknowledge
Content-Type: application/json

{
  "acknowledged_by": "operator_1"
}
```

#### Resolve Alert
```http
PATCH /api/alerts/:id/resolve
Content-Type: application/json

{
  "resolved_by": "operator_1"
}
```

#### Delete Alert
```http
DELETE /api/alerts/:id
```

---

### History

#### Get Flow History
```http
GET /api/history/flow?hours=24&interval=300&limit=1000
```

#### Get Ultrasonic History
```http
GET /api/history/ultrasonic?hours=24&interval=300&limit=1000
```

#### Get AI Detection History
```http
GET /api/history/ai-detections?limit=500
```

#### Get Overloading Incidents
```http
GET /api/history/overloading-incidents?limit=200
```

#### Get Mechanical History
```http
GET /api/history/mechanical?limit=500
```

#### Get Chamber History
```http
GET /api/history/chamber?limit=500
```

#### Export Flow Data (CSV)
```http
GET /api/history/export/flow?hours=24
Content-Type: text/csv
```

#### Export Ultrasonic Data (CSV)
```http
GET /api/history/export/ultrasonic?hours=24
Content-Type: text/csv
```

---

### Devices

#### List Devices
```http
GET /api/devices
```

#### Get Device
```http
GET /api/devices/:deviceId
```

#### Register Device
```http
POST /api/devices
Content-Type: application/json

{
  "device_id": "NEW-SENSOR-001",
  "name": "Additional Ultrasonic Sensor",
  "type": "sensor_ultrasonic",
  "status": "connected",
  "location": "Secondary Chamber",
  "firmware_version": "1.0.0",
  "configuration": { "mount_height_cm": 50 }
}
```

#### Update Device
```http
PATCH /api/devices/:deviceId
Content-Type: application/json

{
  "status": "disconnected",
  "configuration": { "threshold": 80 }
}
```

#### Delete Device
```http
DELETE /api/devices/:deviceId
```

#### Device Heartbeat
```http
POST /api/devices/:deviceId/heartbeat
```

---

### Settings

#### Get Settings
```http
GET /api/settings
```

#### Update Settings
```http
PATCH /api/settings
Content-Type: application/json

{
  "demo_mode": "enabled",
  "thresholds": {
    "chamber_nearly_full": 75,
    "chamber_full": 90,
    "flow_low_threshold": 2,
    "flow_zero_threshold": 0.1,
    "accumulation_moderate": 0.5,
    "accumulation_high": 0.7,
    "accumulation_overloading": 0.85,
    "flow_change_alert": 30,
    "persistence_check_count": 3
  },
  "notifications": {
    "email_enabled": true,
    "sms_enabled": false,
    "push_enabled": true,
    "critical_only": false
  },
  "camera": {
    "stream_enabled": true,
    "snapshot_interval": 30,
    "resolution": "640x480"
  },
  "ai": {
    "detection_interval": 5,
    "confidence_threshold": 0.5,
    "model_path": "/models/yolov8n-drainage-v1.2.pt"
  },
  "mechanical": {
    "auto_cycle_enabled": true,
    "cycle_interval_minutes": 30,
    "safety_confirmation_required": true
  },
  "maintenance": {
    "filter_inspection_interval_days": 7,
    "chamber_cleaning_reminder_threshold": 70
  }
}
```

#### Reset Settings
```http
POST /api/settings/reset
```

---

### Health

#### Health Check
```http
GET /api/health
```

#### Readiness Probe
```http
GET /api/health/ready
```

#### Liveness Probe
```http
GET /api/health/live
```

---

## Data Types

### UltrasonicReading
```typescript
interface UltrasonicReading {
  id: string;
  timestamp: string;
  distance_cm: number;
  fill_percentage: number;
  remaining_capacity_cm: number;
  chamber_status: 'normal' | 'filling' | 'nearly_full' | 'full';
  sensor_status: 'online' | 'offline' | 'error' | 'calibrating';
  is_demo: boolean;
}
```

### FlowReading
```typescript
interface FlowReading {
  id: string;
  timestamp: string;
  pulse_count: number;
  flow_rate_lpm: number;
  total_volume_l: number;
  flow_status: 'normal' | 'low' | 'zero' | 'abnormal';
  sensor_status: 'online' | 'offline' | 'error' | 'calibrating';
  conversion_factor: number;
  is_demo: boolean;
}
```

### AIDetection
```typescript
interface AIDetection {
  id: string;
  frame_id: string;
  timestamp: string;
  detections: Array<{
    class_id: number;
    class_name: string;
    confidence: number;
    bbox: [number, number, number, number]; // x, y, width, height (normalized)
  }>;
  accumulation_level: 'normal' | 'moderate' | 'high' | 'overloading';
  confidence: number;
  processing_time_ms: number;
  model_version: string;
  is_demo: boolean;
}
```

### SystemAlert
```typescript
interface SystemAlert {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'critical';
  source_component: string;
  source_id: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
  metadata: Record<string, unknown>;
  is_demo: boolean;
}
```

---

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "error": "Validation error",
  "details": [
    {
      "path": ["distance_cm"],
      "message": "Expected number, received string"
    }
  ]
}
```

### Not Found (404)
```json
{
  "success": false,
  "error": "Not found",
  "message": "Device not found"
}
```

### Internal Error (500)
```json
{
  "success": false,
  "error": "Internal server error"
}
```

---

## Rate Limiting
- Default: 100 requests/minute per IP
- WebSocket: 50 connections per IP
- Sensor endpoints: 10 requests/second per device

---

## Versioning
- Current version: v1
- URL pattern: `/api/v1/` (future)
- Breaking changes will increment version

---

*Last Updated: December 2024*
*API Version: 1.0*