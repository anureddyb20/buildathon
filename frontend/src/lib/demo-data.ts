import type {
  UltrasonicReading,
  FlowReading,
  ESP32Status,
  CameraFrame,
  AIDetection,
  CameraStatus,
  AIModelStatus,
  WasteAccumulationEvent,
  OverloadingDetection,
  FilterStatusData,
  MechanicalComponent,
  MechanicalOperation,
  ChamberData,
  SystemAlert,
  SystemHealth,
  TimeSeriesDataPoint,
  FlowHistoryData,
  UltrasonicHistoryData,
  AIDetectionHistory,
  OverloadingIncident,
  MechanicalHistory,
  ChamberHistory,
  Device,
  SystemSettings,
  DemoConfig,
} from '@/types';

// Demo configuration
export const demoConfig: DemoConfig = {
  enabled: true,
  sensors: true,
  camera: true,
  ai: true,
  mechanical: true,
  alerts: true,
  update_interval_ms: 2000,
};

// Waste categories for AI detection
export const WASTE_CATEGORIES = [
  'plastic_bottle',
  'plastic_bag',
  'paper',
  'leaves',
  'solid_debris',
  'organic_waste',
  'metal_can',
  'styrofoam',
] as const;

export type WasteCategory = (typeof WASTE_CATEGORIES)[number];

// Chamber configuration
const CHAMBER_HEIGHT_CM = 50; // Total chamber height
const CHAMBER_CAPACITY_L = 25; // Total capacity in liters
const ULTRASONIC_MOUNT_HEIGHT_CM = 55; // Sensor mounted above chamber

// Flow sensor calibration (pulses per liter) - typical YF-S201 or similar
const FLOW_CONVERSION_FACTOR = 450; // pulses per liter

// Generate realistic demo ultrasonic reading
export function generateDemoUltrasonicReading(isDemo = true): UltrasonicReading {
  // Simulate waste accumulation over time with some noise
  const timeFactor = (Date.now() / 100000) % 1; // Cycles every ~27 hours
  const baseDistance = 45 + Math.sin(timeFactor * Math.PI * 2) * 20; // 25-65 cm
  const noise = (Math.random() - 0.5) * 2; // ±1cm noise
  const distance_cm = Math.max(5, Math.min(55, baseDistance + noise));
  const fill_percentage = Math.max(0, Math.min(100, ((ULTRASONIC_MOUNT_HEIGHT_CM - distance_cm) / CHAMBER_HEIGHT_CM) * 100));
  const remaining_capacity_cm = Math.max(0, distance_cm - 5); // 5cm minimum
  
  let chamber_status: UltrasonicReading['chamber_status'] = 'normal';
  if (fill_percentage >= 90) chamber_status = 'full';
  else if (fill_percentage >= 75) chamber_status = 'nearly_full';
  else if (fill_percentage >= 30) chamber_status = 'filling';

  return {
    id: `ultra-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    distance_cm: Number(distance_cm.toFixed(1)),
    fill_percentage: Number(fill_percentage.toFixed(1)),
    remaining_capacity_cm: Number(remaining_capacity_cm.toFixed(1)),
    chamber_status,
    sensor_status: 'online',
    is_demo: isDemo,
  };
}

// Generate realistic demo flow reading
export function generateDemoFlowReading(isDemo = true, previousPulseCount = 0): FlowReading {
  // Simulate varying flow with daily patterns
  const hour = new Date().getHours();
  const isPeakHours = (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 21);
  const baseFlow = isPeakHours ? 15 + Math.random() * 10 : 3 + Math.random() * 5; // L/min
  const anomaly = Math.random() < 0.02 ? 0 : 1; // 2% chance of zero flow
  const flow_rate_lpm = baseFlow * anomaly;
  
  const pulse_increment = Math.round(flow_rate_lpm / 60 * FLOW_CONVERSION_FACTOR); // pulses per second
  const pulse_count = previousPulseCount + pulse_increment;
  const total_volume_l = pulse_count / FLOW_CONVERSION_FACTOR;

  let flow_status: FlowReading['flow_status'] = 'normal';
  if (flow_rate_lpm === 0) flow_status = 'zero';
  else if (flow_rate_lpm < 2) flow_status = 'low';
  else if (flow_rate_lpm > 50) flow_status = 'abnormal';

  return {
    id: `flow-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    pulse_count,
    flow_rate_lpm: Number(flow_rate_lpm.toFixed(2)),
    total_volume_l: Number(total_volume_l.toFixed(3)),
    flow_status,
    sensor_status: 'online',
    conversion_factor: FLOW_CONVERSION_FACTOR,
    is_demo: isDemo,
  };
}

// Generate demo ESP32 status
export function generateDemoESP32Status(isDemo = true): ESP32Status {
  const uptime = Math.floor(Date.now() / 1000) % 86400; // Simulate uptime within a day
  return {
    device_id: 'ESP32-DRAINAGE-001',
    connection_status: 'connected',
    wifi_connected: true,
    wifi_rssi: -45 - Math.floor(Math.random() * 20), // -45 to -65 dBm
    last_communication: new Date().toISOString(),
    uptime_seconds: uptime,
    free_heap: 180000 + Math.floor(Math.random() * 20000),
    sensor_communication: {
      ultrasonic: 'online',
      flow: 'online',
    },
    controller_errors: [],
    firmware_version: '2.1.0',
    is_demo: isDemo,
  };
}

// Generate demo camera frame
export function generateDemoCameraFrame(isDemo = true): CameraFrame {
  return {
    id: `frame-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    image_url: `/demo/camera-frame-${Math.floor(Math.random() * 5) + 1}.jpg`,
    width: 640,
    height: 480,
    camera_status: 'connected',
    is_demo: isDemo,
  };
}

// Generate demo AI detection
export function generateDemoAIDetection(frameId: string, isDemo = true): AIDetection {
  const accumulationLevels: AIDetection['accumulation_level'][] = ['normal', 'moderate', 'high', 'overloading'];
  const weights = [0.5, 0.3, 0.15, 0.05]; // Mostly normal, rarely overloading
  const random = Math.random();
  let accumulationLevel: AIDetection['accumulation_level'] = 'normal';
  let cumulative = 0;
  
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (random <= cumulative) {
      accumulationLevel = accumulationLevels[i];
      break;
    }
  }

  const detectionCount = accumulationLevel === 'normal' ? Math.floor(Math.random() * 2) : 
                         accumulationLevel === 'moderate' ? 1 + Math.floor(Math.random() * 3) :
                         accumulationLevel === 'high' ? 3 + Math.floor(Math.random() * 4) :
                         5 + Math.floor(Math.random() * 5);

  const detections: AIDetection['detections'] = [];
  for (let i = 0; i < detectionCount; i++) {
    const category = WASTE_CATEGORIES[Math.floor(Math.random() * WASTE_CATEGORIES.length)];
    detections.push({
      class_id: WASTE_CATEGORIES.indexOf(category),
      class_name: category,
      confidence: 0.6 + Math.random() * 0.35,
      bbox: [
        Math.random() * 0.6,
        Math.random() * 0.6,
        0.15 + Math.random() * 0.25,
        0.15 + Math.random() * 0.25,
      ] as [number, number, number, number],
    });
  }

  return {
    id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    frame_id: frameId,
    timestamp: new Date().toISOString(),
    detections,
    accumulation_level: accumulationLevel,
    confidence: detections.length > 0 ? detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length : 0,
    processing_time_ms: 45 + Math.floor(Math.random() * 30),
    model_version: 'yolov8n-drainage-v1.2',
    is_demo: isDemo,
  };
}

// Generate demo camera status
export function generateDemoCameraStatus(isDemo = true): CameraStatus {
  return {
    camera_id: 'CAM-DRAINAGE-001',
    connection_status: 'connected',
    stream_url: '/ai/stream',
    last_frame: new Date().toISOString(),
    fps: 15,
    resolution: '640x480',
    error_message: null,
    is_demo: isDemo,
  };
}

// Generate demo AI model status
export function generateDemoAIModelStatus(isDemo = true): AIModelStatus {
  return {
    model_id: 'yolov8n-drainage-v1.2',
    connection_status: 'connected',
    model_version: '1.2.0',
    classes: [...WASTE_CATEGORIES],
    last_inference: new Date().toISOString(),
    avg_inference_time_ms: 52,
    error_message: null,
    is_demo: isDemo,
  };
}

// Generate demo waste accumulation event
export function generateDemoWasteAccumulationEvent(
  aiDetection: AIDetection,
  currentFlow: number,
  previousFlow: number,
  isDemo = true
): WasteAccumulationEvent {
  const flowChangePercent = previousFlow > 0 ? ((currentFlow - previousFlow) / previousFlow) * 100 : 0;
  
  let blockageRisk: WasteAccumulationEvent['blockage_risk'] = 'none';
  if (aiDetection.accumulation_level === 'overloading' && flowChangePercent < -30) blockageRisk = 'confirmed';
  else if (aiDetection.accumulation_level === 'high' && flowChangePercent < -20) blockageRisk = 'high';
  else if (aiDetection.accumulation_level === 'moderate' && flowChangePercent < -10) blockageRisk = 'medium';
  else if (aiDetection.accumulation_level !== 'normal') blockageRisk = 'low';

  const recommendedActions: Record<WasteAccumulationEvent['blockage_risk'], string> = {
    none: 'Continue monitoring',
    low: 'Increase monitoring frequency',
    medium: 'Prepare for manual inspection',
    high: 'Schedule mechanical cleaning cycle',
    confirmed: 'IMMEDIATE ACTION REQUIRED: Activate waste removal system',
  };

  return {
    id: `waste-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    accumulation_level: aiDetection.accumulation_level,
    current_flow_rate: currentFlow,
    previous_flow_rate: previousFlow,
    flow_change_percent: Number(flowChangePercent.toFixed(1)),
    ai_detection_id: aiDetection.id,
    blockage_risk: blockageRisk,
    recommended_action: recommendedActions[blockageRisk],
    sensor_validation: true,
    persistence_check: aiDetection.accumulation_level !== 'normal',
    is_demo: isDemo,
  };
}

// Generate demo overloading detection
export function generateDemoOverloadingDetection(
  frameId: string,
  aiDetection: AIDetection,
  flowRate: number,
  isDemo = true
): OverloadingDetection | null {
  if (aiDetection.accumulation_level !== 'overloading') return null;

  return {
    id: `overload-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    camera_frame_id: frameId,
    ai_detection_id: aiDetection.id,
    accumulation_level: aiDetection.accumulation_level,
    detected_categories: Array.from(new Set(aiDetection.detections.map(d => d.class_name))),
    max_confidence: Math.max(...aiDetection.detections.map(d => d.confidence)),
    flow_rate_at_detection: flowRate,
    is_confirmed: true,
    acknowledged: false,
    resolved: false,
    resolved_at: null,
    is_demo: isDemo,
  };
}

// Generate demo filter status
export function generateDemoFilterStatus(filterId: 'primary' | 'secondary', isDemo = true): FilterStatusData {
  const accumulation = Math.random() * 100;
  let status: FilterStatusData['status'] = 'clean';
  if (accumulation >= 80) status = 'needs_cleaning';
  else if (accumulation >= 60) status = 'needs_inspection';
  else if (accumulation >= 30) status = 'accumulating';

  return {
    filter_id: filterId,
    status,
    accumulation_level: Number(accumulation.toFixed(1)),
    last_inspection: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
    last_cleaning: new Date(Date.now() - Math.random() * 30 * 86400000).toISOString(),
    next_maintenance_due: new Date(Date.now() + (30 - Math.random() * 30) * 86400000).toISOString(),
    pressure_drop: null,
    is_demo: isDemo,
  };
}

// Generate demo mechanical components
export function generateDemoMechanicalComponents(isDemo = true): MechanicalComponent[] {
  return [
    {
      component_id: 'servo_mg996r_1',
      name: 'Main Rake Servo (MG996R)',
      type: 'servo_mg996r',
      status: 'idle',
      current_position: 0,
      target_position: null,
      total_cycles: 1247,
      last_operation: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      fault_message: null,
      is_demo: isDemo,
    },
    {
      component_id: 'servo_sg90_1',
      name: 'Bypass Valve Servo (SG90)',
      type: 'servo_sg90',
      status: 'idle',
      current_position: 90,
      target_position: null,
      total_cycles: 892,
      last_operation: new Date(Date.now() - Math.random() * 7200000).toISOString(),
      fault_message: null,
      is_demo: isDemo,
    },
    {
      component_id: 'rake_pusher_1',
      name: 'Mechanical Rake/Pusher',
      type: 'rake_pusher',
      status: 'idle',
      current_position: 0,
      target_position: null,
      total_cycles: 1247,
      last_operation: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      fault_message: null,
      is_demo: isDemo,
    },
    {
      component_id: 'bypass_1',
      name: 'Bypass Mechanism',
      type: 'bypass_mechanism',
      status: 'idle',
      current_position: 100, // 100 = open, 0 = closed
      target_position: null,
      total_cycles: 892,
      last_operation: new Date(Date.now() - Math.random() * 7200000).toISOString(),
      fault_message: null,
      is_demo: isDemo,
    },
  ];
}

// Generate demo mechanical operation
export function generateDemoMechanicalOperation(componentId: string, isDemo = true): MechanicalOperation {
  const operationTypes: MechanicalOperation['operation_type'][] = ['auto_cycle', 'manual_trigger', 'maintenance'];
  return {
    id: `mech-op-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    component_id: componentId,
    operation_type: operationTypes[Math.floor(Math.random() * operationTypes.length)],
    status: 'completed',
    duration_ms: 2000 + Math.floor(Math.random() * 3000),
    error_message: null,
    initiated_by: 'system',
    is_demo: isDemo,
  };
}

// Generate demo chamber data
export function generateDemoChamberData(ultrasonic: UltrasonicReading, isDemo = true): ChamberData {
  const currentVolume = (ultrasonic.fill_percentage / 100) * CHAMBER_CAPACITY_L;
  return {
    chamber_id: 'CHAMBER-001',
    ultrasonic_reading: ultrasonic,
    capacity_liters: CHAMBER_CAPACITY_L,
    current_volume_liters: Number(currentVolume.toFixed(2)),
    fill_percentage: ultrasonic.fill_percentage,
    condition: ultrasonic.chamber_status,
    last_emptied: new Date(Date.now() - Math.random() * 7 * 86400000).toISOString(),
    cleaning_required: ultrasonic.chamber_status === 'nearly_full' || ultrasonic.chamber_status === 'full',
    manual_removal_confirmed: false,
    is_demo: isDemo,
  };
}

// Generate demo system alerts
export function generateDemoAlerts(isDemo = true): SystemAlert[] {
  const alertTemplates: Omit<SystemAlert, 'id' | 'timestamp' | 'acknowledged_by' | 'acknowledged_at' | 'resolved_by' | 'resolved_at' | 'metadata' | 'is_demo'>[] = [
    {
      title: 'AI Overloading Detected',
      description: 'Excessive waste accumulation detected with 92% confidence. Flow rate dropped 45%.',
      severity: 'critical',
      source_component: 'ai_detection',
      source_id: 'ai-det-001',
      status: 'active',
    },
    {
      title: 'Chamber Nearly Full',
      description: 'Waste collection chamber at 82% capacity. Schedule emptying within 4 hours.',
      severity: 'warning',
      source_component: 'ultrasonic_sensor',
      source_id: 'ultra-001',
      status: 'active',
    },
    {
      title: 'Low Flow Rate Detected',
      description: 'Flow rate dropped to 1.2 L/min (threshold: 2 L/min). Possible partial blockage.',
      severity: 'warning',
      source_component: 'flow_sensor',
      source_id: 'flow-001',
      status: 'acknowledged',
    },
    {
      title: 'Camera Connection Restored',
      description: 'Camera CAM-DRAINAGE-001 reconnected after 3min 22sec downtime.',
      severity: 'info',
      source_component: 'camera',
      source_id: 'cam-001',
      status: 'resolved',
    },
    {
      title: 'Primary Filter Inspection Due',
      description: 'Primary filter accumulation at 65%. Inspection recommended within 48 hours.',
      severity: 'info',
      source_component: 'primary_filter',
      source_id: 'filter-primary',
      status: 'active',
    },
    {
      title: 'Mechanical Cycle Completed',
      description: 'Automatic waste removal cycle completed successfully. Duration: 3.2s.',
      severity: 'info',
      source_component: 'mechanical_rake',
      source_id: 'servo_mg996r_1',
      status: 'resolved',
    },
  ];

  return alertTemplates.map((template, index) => ({
    ...template,
    id: `alert-${Date.now()}-${index}`,
    timestamp: new Date(Date.now() - index * 3600000).toISOString(),
    acknowledged_by: template.status === 'acknowledged' ? 'operator_1' : null,
    acknowledged_at: template.status === 'acknowledged' ? new Date(Date.now() - index * 3600000 + 60000).toISOString() : null,
    resolved_by: template.status === 'resolved' ? 'operator_1' : null,
    resolved_at: template.status === 'resolved' ? new Date(Date.now() - index * 3600000 + 120000).toISOString() : null,
    metadata: {},
    is_demo: isDemo,
  }));
}

// Generate demo system health
export function generateDemoSystemHealth(isDemo = true): SystemHealth {
  return {
    overall: 'healthy',
    components: {
      sensors: 'healthy',
      camera: 'healthy',
      ai_model: 'healthy',
      mechanical: 'healthy',
      filters: 'degraded',
      chamber: 'healthy',
      connectivity: 'healthy',
    },
    active_alerts_count: 3,
    critical_alerts_count: 1,
    last_updated: new Date().toISOString(),
  };
}

// Generate demo devices
export function generateDemoDevices(isDemo = true): Device[] {
  return [
    {
      device_id: 'ESP32-DRAINAGE-001',
      name: 'Main Controller (ESP32)',
      type: 'esp32',
      status: 'connected',
      location: 'Drainage Station Alpha',
      firmware_version: '2.1.0',
      last_seen: new Date().toISOString(),
      configuration: { wifi_ssid: 'DrainageNet', mqtt_enabled: true },
      is_demo: isDemo,
    },
    {
      device_id: 'CAM-DRAINAGE-001',
      name: 'Drainage Channel Camera',
      type: 'camera',
      status: 'connected',
      location: 'Channel Inlet - North',
      firmware_version: '1.0.5',
      last_seen: new Date().toISOString(),
      configuration: { resolution: '640x480', fps: 15, night_vision: true },
      is_demo: isDemo,
    },
    {
      device_id: 'AI-SERVER-001',
      name: 'AI Inference Server',
      type: 'ai_server',
      status: 'connected',
      location: 'Edge Computing Unit',
      firmware_version: 'yolov8n-v1.2',
      last_seen: new Date().toISOString(),
      configuration: { model: 'yolov8n-drainage', device: 'cuda:0' },
      is_demo: isDemo,
    },
    {
      device_id: 'ULTRA-001',
      name: 'Ultrasonic Sensor (HC-SR04)',
      type: 'sensor_ultrasonic',
      status: 'connected',
      location: 'Waste Collection Chamber',
      firmware_version: 'N/A',
      last_seen: new Date().toISOString(),
      configuration: { mount_height_cm: 55, chamber_height_cm: 50 },
      is_demo: isDemo,
    },
    {
      device_id: 'FLOW-001',
      name: 'Flow Sensor (YF-S201)',
      type: 'sensor_flow',
      status: 'connected',
      location: 'Drainage Outlet Pipe',
      firmware_version: 'N/A',
      last_seen: new Date().toISOString(),
      configuration: { conversion_factor: 450, pipe_diameter_mm: 50 },
      is_demo: isDemo,
    },
    {
      device_id: 'SERVO-MG996R-1',
      name: 'Main Rake Servo (MG996R)',
      type: 'servo_mg996r',
      status: 'connected',
      location: 'Waste Removal Mechanism',
      firmware_version: 'N/A',
      last_seen: new Date().toISOString(),
      configuration: { min_pulse: 500, max_pulse: 2500, range_degrees: 180 },
      is_demo: isDemo,
    },
    {
      device_id: 'SERVO-SG90-1',
      name: 'Bypass Valve Servo (SG90)',
      type: 'servo_sg90',
      status: 'connected',
      location: 'Bypass Mechanism',
      firmware_version: 'N/A',
      last_seen: new Date().toISOString(),
      configuration: { min_pulse: 500, max_pulse: 2400, range_degrees: 180 },
      is_demo: isDemo,
    },
  ];
}

// Generate demo settings
export function generateDemoSettings(): SystemSettings {
  return {
    system_name: 'Smart Drainage System',
    location: 'Station Alpha',
    timezone: 'UTC',
    language: 'en',
    demo_mode: 'enabled',
    thresholds: {
      chamber_nearly_full: 75,
      chamber_full: 90,
      flow_low_threshold: 2,
      flow_zero_threshold: 0.1,
      accumulation_moderate: 0.5,
      accumulation_high: 0.7,
      accumulation_overloading: 0.85,
      flow_change_alert: 30,
      persistence_check_count: 3,
    },
    notifications: {
      email_enabled: true,
      sms_enabled: false,
      push_enabled: true,
      critical_only: false,
    },
    camera: {
      stream_enabled: true,
      snapshot_interval: 30,
      resolution: '640x480',
    },
    ai: {
      detection_interval: 5,
      confidence_threshold: 0.5,
      model_path: '/models/yolov8n-drainage-v1.2.pt',
    },
    mechanical: {
      auto_cycle_enabled: true,
      cycle_interval_minutes: 30,
      safety_confirmation_required: true,
    },
    maintenance: {
      filter_inspection_interval_days: 7,
      chamber_cleaning_reminder_threshold: 70,
    },
    security: {
      api_key: '',
      webhook_url: '',
      data_retention_days: '90',
    },
  };
}

// Generate historical data for charts
export function generateFlowHistory(hours = 24, isDemo = true): FlowHistoryData[] {
  const data: FlowHistoryData[] = [];
  const now = new Date();
  
  for (let i = hours * 60; i >= 0; i -= 5) { // 5-minute intervals
    const timestamp = new Date(now.getTime() - i * 60000);
    const hour = timestamp.getHours();
    const isPeakHours = (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 21);
    const baseFlow = isPeakHours ? 15 + Math.random() * 10 : 3 + Math.random() * 5;
    const flowRate = Math.max(0, baseFlow + (Math.random() - 0.5) * 3);
    
    data.push({
      timestamp: timestamp.toISOString(),
      value: Number(flowRate.toFixed(2)),
      flow_rate_lpm: Number(flowRate.toFixed(2)),
      total_volume_l: 0, // Would be calculated cumulatively
    });
  }
  return data;
}

export function generateUltrasonicHistory(hours = 24, isDemo = true): UltrasonicHistoryData[] {
  const data: UltrasonicHistoryData[] = [];
  const now = new Date();
  
  for (let i = hours * 12; i >= 0; i--) { // 5-minute intervals
    const timestamp = new Date(now.getTime() - i * 300000);
    const timeFactor = (timestamp.getTime() / 10000000) % 1;
    const baseDistance = 45 + Math.sin(timeFactor * Math.PI * 2) * 20;
    const noise = (Math.random() - 0.5) * 2;
    const distance = Math.max(5, Math.min(55, baseDistance + noise));
    const fillPercentage = Math.max(0, Math.min(100, ((55 - distance) / 50) * 100));
    
    data.push({
      timestamp: timestamp.toISOString(),
      value: Number(fillPercentage.toFixed(1)),
      distance_cm: Number(distance.toFixed(1)),
      fill_percentage: Number(fillPercentage.toFixed(1)),
    });
  }
  return data;
}

export function generateAIDetectionHistory(count = 50, isDemo = true): AIDetectionHistory[] {
  const data: AIDetectionHistory[] = [];
  const now = new Date();
  const levels: AIDetectionHistory['accumulation_level'][] = ['normal', 'moderate', 'high', 'overloading'];
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 1800000); // 30-min intervals
    const level = levels[Math.floor(Math.random() * levels.length)];
    const detectionCount = level === 'normal' ? Math.floor(Math.random() * 2) : 
                          level === 'moderate' ? 1 + Math.floor(Math.random() * 3) :
                          level === 'high' ? 3 + Math.floor(Math.random() * 4) :
                          5 + Math.floor(Math.random() * 5);
    
    const categories = Array.from({ length: detectionCount }, () => 
      WASTE_CATEGORIES[Math.floor(Math.random() * WASTE_CATEGORIES.length)]
    );
    
    data.push({
      id: `ai-hist-${i}`,
      timestamp: timestamp.toISOString(),
      accumulation_level: level,
      detection_count: detectionCount,
      categories,
      max_confidence: 0.6 + Math.random() * 0.35,
    });
  }
  return data;
}

export function generateOverloadingIncidents(count = 20, isDemo = true): OverloadingIncident[] {
  const data: OverloadingIncident[] = [];
  const now = new Date();
  const triggers: OverloadingIncident['trigger_type'][] = ['ai_only', 'flow_only', 'combined'];
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 86400000 * 3); // Every 3 days
    const duration = 300 + Math.floor(Math.random() * 3600); // 5 min to 1 hour
    const maxLevel = ['high', 'overloading'][Math.floor(Math.random() * 2)] as 'high' | 'overloading';
    
    data.push({
      id: `overload-inc-${i}`,
      timestamp: timestamp.toISOString(),
      duration_seconds: duration,
      max_accumulation_level: maxLevel,
      min_flow_rate: Math.random() * 5,
      trigger_type: triggers[Math.floor(Math.random() * triggers.length)],
      resolved: Math.random() > 0.2,
    });
  }
  return data;
}

export function generateMechanicalHistory(count = 100, isDemo = true): MechanicalHistory[] {
  const data: MechanicalHistory[] = [];
  const now = new Date();
  const components = ['servo_mg996r_1', 'servo_sg90_1', 'rake_pusher_1', 'bypass_1'];
  const types = ['auto_cycle', 'manual_trigger', 'maintenance', 'emergency'];
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 1800000); // 30-min intervals
    data.push({
      id: `mech-hist-${i}`,
      timestamp: timestamp.toISOString(),
      component_id: components[Math.floor(Math.random() * components.length)],
      operation_type: types[Math.floor(Math.random() * types.length)],
      status: Math.random() > 0.05 ? 'completed' : 'failed',
      duration_ms: 1500 + Math.floor(Math.random() * 3000),
    });
  }
  return data;
}

export function generateChamberHistory(count = 100, isDemo = true): ChamberHistory[] {
  const data: ChamberHistory[] = [];
  const now = new Date();
  const actions: ChamberHistory['action'][] = ['filled', 'emptied', 'cleaned', 'threshold_reached'];
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 3600000); // Hourly
    const fillPercentage = Math.random() * 100;
    const action = fillPercentage > 80 ? 'threshold_reached' : 
                   fillPercentage < 10 ? 'emptied' :
                   fillPercentage < 20 ? 'cleaned' : 'filled';
    
    data.push({
      id: `chamber-hist-${i}`,
      timestamp: timestamp.toISOString(),
      fill_percentage: Number(fillPercentage.toFixed(1)),
      action,
      volume_liters: Number((fillPercentage / 100 * 25).toFixed(2)),
    });
  }
  return data;
}