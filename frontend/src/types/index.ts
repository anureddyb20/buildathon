// Core system types for Smart Drainage Monitoring System

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'error';
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type ChamberStatus = 'normal' | 'filling' | 'nearly_full' | 'full';
export type WasteAccumulationLevel = 'normal' | 'moderate' | 'high' | 'overloading';
export type FlowStatus = 'normal' | 'low' | 'zero' | 'abnormal';
export type SensorStatus = 'online' | 'offline' | 'error' | 'calibrating';
export type MechanicalStatus = 'idle' | 'operating' | 'fault' | 'maintenance';
export type FilterStatus = 'clean' | 'accumulating' | 'needs_inspection' | 'needs_cleaning' | 'fault';
export type OperationMode = 'auto' | 'manual' | 'maintenance';
export type DemoModeState = 'enabled' | 'disabled' | 'partial';

// Sensor readings
export interface UltrasonicReading {
  id: string;
  timestamp: string;
  distance_cm: number;
  fill_percentage: number;
  remaining_capacity_cm: number;
  chamber_status: ChamberStatus;
  sensor_status: SensorStatus;
  is_demo: boolean;
}

export interface FlowReading {
  id: string;
  timestamp: string;
  pulse_count: number;
  flow_rate_lpm: number;
  total_volume_l: number;
  flow_status: FlowStatus;
  sensor_status: SensorStatus;
  conversion_factor: number; // pulses per liter - sensor specific
  is_demo: boolean;
}

export interface SensorData {
  ultrasonic: UltrasonicReading | null;
  flow: FlowReading | null;
  last_updated: string;
}

// ESP32 Controller
export interface ESP32Status {
  device_id: string;
  connection_status: ConnectionStatus;
  wifi_connected: boolean;
  wifi_rssi: number;
  last_communication: string;
  uptime_seconds: number;
  free_heap: number;
  sensor_communication: {
    ultrasonic: SensorStatus;
    flow: SensorStatus;
  };
  controller_errors: string[];
  firmware_version: string;
  is_demo: boolean;
}

// Camera & AI
export interface CameraFrame {
  id: string;
  timestamp: string;
  image_url: string;
  width: number;
  height: number;
  camera_status: ConnectionStatus;
  is_demo: boolean;
}

export interface AIDetection {
  id: string;
  frame_id: string;
  timestamp: string;
  detections: DetectionObject[];
  accumulation_level: WasteAccumulationLevel;
  confidence: number;
  processing_time_ms: number;
  model_version: string;
  is_demo: boolean;
}

export interface DetectionObject {
  class_id: number;
  class_name: string;
  confidence: number;
  bbox: [number, number, number, number]; // x, y, width, height (normalized 0-1)
}

export interface CameraStatus {
  camera_id: string;
  connection_status: ConnectionStatus;
  stream_url: string | null;
  last_frame: string | null;
  fps: number;
  resolution: string;
  error_message: string | null;
  is_demo: boolean;
}

export interface AIModelStatus {
  model_id: string;
  connection_status: ConnectionStatus;
  model_version: string;
  classes: string[];
  last_inference: string | null;
  avg_inference_time_ms: number;
  error_message: string | null;
  is_demo: boolean;
}

// Waste Accumulation & Overloading
export interface WasteAccumulationEvent {
  id: string;
  timestamp: string;
  accumulation_level: WasteAccumulationLevel;
  current_flow_rate: number;
  previous_flow_rate: number;
  flow_change_percent: number;
  ai_detection_id: string | null;
  blockage_risk: 'none' | 'low' | 'medium' | 'high' | 'confirmed';
  recommended_action: string;
  sensor_validation: boolean;
  persistence_check: boolean;
  is_demo: boolean;
}

export interface OverloadingDetection {
  id: string;
  timestamp: string;
  camera_frame_id: string;
  ai_detection_id: string;
  accumulation_level: WasteAccumulationLevel;
  detected_categories: string[];
  max_confidence: number;
  flow_rate_at_detection: number;
  is_confirmed: boolean;
  acknowledged: boolean;
  resolved: boolean;
  resolved_at: string | null;
  is_demo: boolean;
}

// Filters
export interface FilterStatusData {
  filter_id: 'primary' | 'secondary';
  status: FilterStatus;
  accumulation_level: number; // 0-100
  last_inspection: string | null;
  last_cleaning: string | null;
  next_maintenance_due: string | null;
  pressure_drop: number | null; // if pressure sensor available
  is_demo: boolean;
}

// Mechanical System
export interface MechanicalComponent {
  component_id: string;
  name: string;
  type: 'servo_mg996r' | 'servo_sg90' | 'rake_pusher' | 'bypass_mechanism';
  status: MechanicalStatus;
  current_position: number; // 0-180 for servos, 0-100 for others
  target_position: number | null;
  total_cycles: number;
  last_operation: string | null;
  fault_message: string | null;
  is_demo: boolean;
}

export interface MechanicalOperation {
  id: string;
  timestamp: string;
  component_id: string;
  operation_type: 'auto_cycle' | 'manual_trigger' | 'maintenance' | 'emergency';
  status: 'completed' | 'failed' | 'in_progress';
  duration_ms: number;
  error_message: string | null;
  initiated_by: string;
  is_demo: boolean;
}

// Waste Collection Chamber
export interface ChamberData {
  chamber_id: string;
  ultrasonic_reading: UltrasonicReading | null;
  capacity_liters: number;
  current_volume_liters: number;
  fill_percentage: number;
  condition: ChamberStatus;
  last_emptied: string | null;
  cleaning_required: boolean;
  manual_removal_confirmed: boolean;
  is_demo: boolean;
}

// Alerts
export interface SystemAlert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  source_component: string;
  source_id: string;
  timestamp: string;
  status: AlertStatus;
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
  metadata: Record<string, unknown>;
  is_demo: boolean;
}

export interface AlertFilters {
  severity: AlertSeverity | 'all';
  status: AlertStatus | 'all';
  component: string | 'all';
  date_range: {
    start: string | null;
    end: string | null;
  };
}

// History & Analytics
export interface TimeSeriesDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface FlowHistoryData extends TimeSeriesDataPoint {
  flow_rate_lpm: number;
  total_volume_l: number;
}

export interface UltrasonicHistoryData extends TimeSeriesDataPoint {
  distance_cm: number;
  fill_percentage: number;
}

export interface AIDetectionHistory {
  id: string;
  timestamp: string;
  accumulation_level: WasteAccumulationLevel;
  detection_count: number;
  categories: string[];
  max_confidence: number;
}

export interface OverloadingIncident {
  id: string;
  timestamp: string;
  duration_seconds: number;
  max_accumulation_level: WasteAccumulationLevel;
  min_flow_rate: number;
  trigger_type: 'ai_only' | 'flow_only' | 'combined';
  resolved: boolean;
}

export interface MechanicalHistory {
  id: string;
  timestamp: string;
  component_id: string;
  operation_type: string;
  status: string;
  duration_ms: number;
}

export interface ChamberHistory {
  id: string;
  timestamp: string;
  fill_percentage: number;
  action: 'filled' | 'emptied' | 'cleaned' | 'threshold_reached';
  volume_liters: number;
}

// System Overview
export interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'critical' | 'unknown';
  components: {
    sensors: 'healthy' | 'degraded' | 'critical';
    camera: 'healthy' | 'degraded' | 'critical';
    ai_model: 'healthy' | 'degraded' | 'critical';
    mechanical: 'healthy' | 'degraded' | 'critical';
    filters: 'healthy' | 'degraded' | 'critical';
    chamber: 'healthy' | 'degraded' | 'critical';
    connectivity: 'healthy' | 'degraded' | 'critical';
  };
  active_alerts_count: number;
  critical_alerts_count: number;
  last_updated: string;
}

// Device Management
export interface Device {
  device_id: string;
  name: string;
  type: 'esp32' | 'camera' | 'ai_server' | 'sensor_ultrasonic' | 'sensor_flow' | 'servo_mg996r' | 'servo_sg90';
  status: ConnectionStatus;
  location: string;
  firmware_version: string;
  last_seen: string;
  configuration: Record<string, unknown>;
  is_demo: boolean;
}

// Settings
export interface SystemSettings {
  // General
  system_name: string;
  location: string;
  timezone: string;
  language: string;
  
  demo_mode: DemoModeState;
  thresholds: {
    chamber_nearly_full: number; // percentage
    chamber_full: number; // percentage
    flow_low_threshold: number; // L/min
    flow_zero_threshold: number; // L/min
    accumulation_moderate: number; // AI confidence threshold
    accumulation_high: number;
    accumulation_overloading: number;
    flow_change_alert: number; // percentage drop
    persistence_check_count: number; // consecutive readings
  };
  notifications: {
    email_enabled: boolean;
    sms_enabled: boolean;
    push_enabled: boolean;
    critical_only: boolean;
  };
  camera: {
    stream_enabled: boolean;
    snapshot_interval: number; // seconds
    resolution: string;
  };
  ai: {
    detection_interval: number; // seconds
    confidence_threshold: number;
    model_path: string;
  };
  mechanical: {
    auto_cycle_enabled: boolean;
    cycle_interval_minutes: number;
    safety_confirmation_required: boolean;
  };
  maintenance: {
    filter_inspection_interval_days: number;
    chamber_cleaning_reminder_threshold: number; // percentage
  };
  security: {
    api_key: string;
    webhook_url: string;
    data_retention_days: string;
  };
}

// WebSocket Events
export interface WSEvents {
  'sensor:ultrasonic': UltrasonicReading;
  'sensor:flow': FlowReading;
  'esp32:status': ESP32Status;
  'camera:frame': CameraFrame;
  'camera:status': CameraStatus;
  'ai:detection': AIDetection;
  'ai:status': AIModelStatus;
  'waste:accumulation': WasteAccumulationEvent;
  'overloading:detected': OverloadingDetection;
  'filter:status': FilterStatusData;
  'mechanical:status': MechanicalComponent;
  'mechanical:operation': MechanicalOperation;
  'chamber:status': ChamberData;
  'alert:new': SystemAlert;
  'alert:updated': SystemAlert;
  'system:health': SystemHealth;
  'settings:updated': Partial<SystemSettings>;
}

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Demo Data Generation
export interface DemoConfig {
  enabled: boolean;
  sensors: boolean;
  camera: boolean;
  ai: boolean;
  mechanical: boolean;
  alerts: boolean;
  update_interval_ms: number;
}