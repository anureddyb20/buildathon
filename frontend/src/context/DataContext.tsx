'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useSocket, useSocketEvent } from './SocketContext';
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
  Device,
  SystemSettings,
  DemoConfig,
  FlowHistoryData,
  UltrasonicHistoryData,
  AIDetectionHistory,
  OverloadingIncident,
  MechanicalHistory,
  ChamberHistory,
} from '@/types';
import {
  generateDemoUltrasonicReading,
  generateDemoFlowReading,
  generateDemoESP32Status,
  generateDemoCameraFrame,
  generateDemoAIDetection,
  generateDemoCameraStatus,
  generateDemoAIModelStatus,
  generateDemoWasteAccumulationEvent,
  generateDemoOverloadingDetection,
  generateDemoFilterStatus,
  generateDemoMechanicalComponents,
  generateDemoMechanicalOperation,
  generateDemoChamberData,
  generateDemoAlerts,
  generateDemoSystemHealth,
  generateDemoDevices,
  generateDemoSettings,
  generateFlowHistory,
  generateUltrasonicHistory,
  generateAIDetectionHistory,
  generateOverloadingIncidents,
  generateMechanicalHistory,
  generateChamberHistory,
  demoConfig,
} from '@/lib/demo-data';

interface DataContextType {
  // Connection status
  isDemoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  
  // Sensor data
  ultrasonicReading: UltrasonicReading | null;
  flowReading: FlowReading | null;
  esp32Status: ESP32Status | null;
  
  // Camera & AI
  cameraFrame: CameraFrame | null;
  cameraStatus: CameraStatus | null;
  aiDetection: AIDetection | null;
  aiModelStatus: AIModelStatus | null;
  
  // Waste accumulation & overloading
  wasteAccumulationEvent: WasteAccumulationEvent | null;
  overloadingDetection: OverloadingDetection | null;
  overloadingHistory: OverloadingDetection[];
  
  // Filters
  primaryFilter: FilterStatusData | null;
  secondaryFilter: FilterStatusData | null;
  
  // Mechanical
  mechanicalComponents: MechanicalComponent[];
  mechanicalOperations: MechanicalOperation[];
  
  // Chamber
  chamberData: ChamberData | null;
  
  // Alerts
  alerts: SystemAlert[];
  unreadAlertsCount: number;
  
  // System health
  systemHealth: SystemHealth | null;
  
  // Devices
  devices: Device[];
  
  // Settings
  settings: SystemSettings | null;
  
  // Historical data
  flowHistory: FlowHistoryData[];
  ultrasonicHistory: UltrasonicHistoryData[];
  aiDetectionHistory: AIDetectionHistory[];
  overloadingIncidents: OverloadingIncident[];
  mechanicalHistory: MechanicalHistory[];
  chamberHistory: ChamberHistory[];
  
  // Actions
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  triggerMechanicalOperation: (componentId: string, operationType: MechanicalOperation['operation_type']) => void;
  confirmChamberEmptying: () => void;
  updateSettings: (settings: Partial<SystemSettings>) => void;
  
  // Demo data generators (for testing)
  simulateUltrasonicReading: () => void;
  simulateFlowReading: () => void;
  simulateAIDetection: () => void;
  simulateOverloadingEvent: () => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isConnected, on, off, emit, toggleDemoMode } = useSocket();
  const [isDemoMode, setIsDemoMode] = useState(demoConfig.enabled);
  
  // Sensor data
  const [ultrasonicReading, setUltrasonicReading] = useState<UltrasonicReading | null>(null);
  const [flowReading, setFlowReading] = useState<FlowReading | null>(null);
  const [esp32Status, setEsp32Status] = useState<ESP32Status | null>(null);
  const previousFlowPulseCount = useRef(0);
  
  // Camera & AI
  const [cameraFrame, setCameraFrame] = useState<CameraFrame | null>(null);
  const [cameraStatus, setCameraStatus] = useState<CameraStatus | null>(null);
  const [aiDetection, setAIDetection] = useState<AIDetection | null>(null);
  const [aiModelStatus, setAIModelStatus] = useState<AIModelStatus | null>(null);
  
  // Waste accumulation & overloading
  const [wasteAccumulationEvent, setWasteAccumulationEvent] = useState<WasteAccumulationEvent | null>(null);
  const [overloadingDetection, setOverloadingDetection] = useState<OverloadingDetection | null>(null);
  const [overloadingHistory, setOverloadingHistory] = useState<OverloadingDetection[]>([]);
  
  // Filters
  const [primaryFilter, setPrimaryFilter] = useState<FilterStatusData | null>(null);
  const [secondaryFilter, setSecondaryFilter] = useState<FilterStatusData | null>(null);
  
  // Mechanical
  const [mechanicalComponents, setMechanicalComponents] = useState<MechanicalComponent[]>([]);
  const [mechanicalOperations, setMechanicalOperations] = useState<MechanicalOperation[]>([]);
  
  // Chamber
  const [chamberData, setChamberData] = useState<ChamberData | null>(null);
  
  // Alerts
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  
  // System health
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  
  // Devices
  const [devices, setDevices] = useState<Device[]>([]);
  
  // Settings
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  
  // Historical data
  const [flowHistory, setFlowHistory] = useState<FlowHistoryData[]>([]);
  const [ultrasonicHistory, setUltrasonicHistory] = useState<UltrasonicHistoryData[]>([]);
  const [aiDetectionHistory, setAIDetectionHistory] = useState<AIDetectionHistory[]>([]);
  const [overloadingIncidents, setOverloadingIncidents] = useState<OverloadingIncident[]>([]);
  const [mechanicalHistory, setMechanicalHistory] = useState<MechanicalHistory[]>([]);
  const [chamberHistory, setChamberHistory] = useState<ChamberHistory[]>([]);

  // Computed
  const unreadAlertsCount = alerts.filter(a => a.status === 'active').length;

  // Initialize demo data
  useEffect(() => {
    if (isDemoMode) {
      setUltrasonicReading(generateDemoUltrasonicReading(true));
      setFlowReading(generateDemoFlowReading(true, 0));
      previousFlowPulseCount.current = 0;
      setEsp32Status(generateDemoESP32Status(true));
      setCameraFrame(generateDemoCameraFrame(true));
      setCameraStatus(generateDemoCameraStatus(true));
      setAIModelStatus(generateDemoAIModelStatus(true));
      setPrimaryFilter(generateDemoFilterStatus('primary', true));
      setSecondaryFilter(generateDemoFilterStatus('secondary', true));
      setMechanicalComponents(generateDemoMechanicalComponents(true));
      setChamberData(generateDemoChamberData(generateDemoUltrasonicReading(true), true));
      setAlerts(generateDemoAlerts(true));
      setSystemHealth(generateDemoSystemHealth(true));
      setDevices(generateDemoDevices(true));
      setSettings(generateDemoSettings());
      setFlowHistory(generateFlowHistory(24, true));
      setUltrasonicHistory(generateUltrasonicHistory(24, true));
      setAIDetectionHistory(generateAIDetectionHistory(50, true));
      setOverloadingIncidents(generateOverloadingIncidents(20, true));
      setMechanicalHistory(generateMechanicalHistory(100, true));
      setChamberHistory(generateChamberHistory(100, true));
    }
  }, [isDemoMode]);

  // Socket event handlers
  useSocketEvent('sensor:ultrasonic', (data: UltrasonicReading) => {
    setUltrasonicReading(data);
    if (chamberData) {
      setChamberData(generateDemoChamberData(data, isDemoMode));
    }
    // Add to history
    setUltrasonicHistory(prev => [...prev.slice(-287), {
      timestamp: data.timestamp,
      value: data.fill_percentage,
      distance_cm: data.distance_cm,
      fill_percentage: data.fill_percentage,
    }]);
  });

  useSocketEvent('sensor:flow', (data: FlowReading) => {
    setFlowReading(data);
    previousFlowPulseCount.current = data.pulse_count;
    // Add to history
    setFlowHistory(prev => [...prev.slice(-287), {
      timestamp: data.timestamp,
      value: data.flow_rate_lpm,
      flow_rate_lpm: data.flow_rate_lpm,
      total_volume_l: data.total_volume_l,
    }]);
  });

  useSocketEvent('esp32:status', (data: ESP32Status) => {
    setEsp32Status(data);
  });

  useSocketEvent('camera:frame', (data: CameraFrame) => {
    setCameraFrame(data);
  });

  useSocketEvent('camera:status', (data: CameraStatus) => {
    setCameraStatus(data);
  });

  useSocketEvent('ai:detection', (data: AIDetection) => {
    setAIDetection(data);
    // Add to history
    setAIDetectionHistory(prev => [...prev.slice(-49), {
      id: data.id,
      timestamp: data.timestamp,
      accumulation_level: data.accumulation_level,
      detection_count: data.detections.length,
      categories: data.detections.map(d => d.class_name),
      max_confidence: data.confidence,
    }]);
    
    // Generate waste accumulation event
    const currentFlow = flowReading?.flow_rate_lpm || 0;
    const previousFlow = flowHistory[flowHistory.length - 2]?.flow_rate_lpm || currentFlow;
    const wasteEvent = generateDemoWasteAccumulationEvent(data, currentFlow, previousFlow, isDemoMode);
    setWasteAccumulationEvent(wasteEvent);
    
    // Check for overloading
    const overloadEvent = generateDemoOverloadingDetection(data.frame_id, data, currentFlow, isDemoMode);
    if (overloadEvent) {
      setOverloadingDetection(overloadEvent);
      setOverloadingHistory(prev => [overloadEvent, ...prev.slice(-19)]);
      setOverloadingIncidents(prev => [{
        id: overloadEvent.id,
        timestamp: overloadEvent.timestamp,
        duration_seconds: 0,
        max_accumulation_level: overloadEvent.accumulation_level,
        min_flow_rate: currentFlow,
        trigger_type: 'combined',
        resolved: false,
      }, ...prev.slice(-19)]);
    }
  });

  useSocketEvent('ai:status', (data: AIModelStatus) => {
    setAIModelStatus(data);
  });

  useSocketEvent('waste:accumulation', (data: WasteAccumulationEvent) => {
    setWasteAccumulationEvent(data);
  });

  useSocketEvent('overloading:detected', (data: OverloadingDetection) => {
    setOverloadingDetection(data);
    setOverloadingHistory(prev => [data, ...prev.slice(-19)]);
  });

  useSocketEvent('filter:status', (data: FilterStatusData) => {
    if (data.filter_id === 'primary') {
      setPrimaryFilter(data);
    } else {
      setSecondaryFilter(data);
    }
  });

  useSocketEvent('mechanical:status', (data: MechanicalComponent) => {
    setMechanicalComponents(prev => {
      const index = prev.findIndex(c => c.component_id === data.component_id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = data;
        return updated;
      }
      return [...prev, data];
    });
  });

  useSocketEvent('mechanical:operation', (data: MechanicalOperation) => {
    setMechanicalOperations(prev => [data, ...prev.slice(-49)]);
    setMechanicalHistory(prev => [{
      id: data.id,
      timestamp: data.timestamp,
      component_id: data.component_id,
      operation_type: data.operation_type,
      status: data.status,
      duration_ms: data.duration_ms,
    }, ...prev.slice(-99)]);
  });

  useSocketEvent('chamber:status', (data: ChamberData) => {
    setChamberData(data);
    setChamberHistory(prev => [{
      id: `chamber-${Date.now()}`,
      timestamp: data.ultrasonic_reading?.timestamp || new Date().toISOString(),
      fill_percentage: data.fill_percentage,
      action: data.fill_percentage > 80 ? 'threshold_reached' : data.fill_percentage < 10 ? 'emptied' : 'filled',
      volume_liters: data.current_volume_liters,
    }, ...prev.slice(-99)]);
  });

  useSocketEvent('alert:new', (data: SystemAlert) => {
    setAlerts(prev => [data, ...prev]);
  });

  useSocketEvent('alert:updated', (data: SystemAlert) => {
    setAlerts(prev => prev.map(a => a.id === data.id ? data : a));
  });

  useSocketEvent('system:health', (data: SystemHealth) => {
    setSystemHealth(data);
  });

  useSocketEvent('settings:updated', (data: Partial<SystemSettings>) => {
    setSettings(prev => prev ? { ...prev, ...data } : null);
  });

  // Demo mode simulation intervals
  useEffect(() => {
    if (!isDemoMode) return;

    const interval = setInterval(() => {
      // Simulate sensor readings
      const ultra = generateDemoUltrasonicReading(true);
      setUltrasonicReading(ultra);
      setChamberData(generateDemoChamberData(ultra, true));
      setUltrasonicHistory(prev => [...prev.slice(-287), {
        timestamp: ultra.timestamp,
        value: ultra.fill_percentage,
        distance_cm: ultra.distance_cm,
        fill_percentage: ultra.fill_percentage,
      }]);

      const flow = generateDemoFlowReading(true, previousFlowPulseCount.current);
      previousFlowPulseCount.current = flow.pulse_count;
      setFlowReading(flow);
      setFlowHistory(prev => [...prev.slice(-287), {
        timestamp: flow.timestamp,
        value: flow.flow_rate_lpm,
        flow_rate_lpm: flow.flow_rate_lpm,
        total_volume_l: flow.total_volume_l,
      }]);

      setEsp32Status(generateDemoESP32Status(true));
    }, demoConfig.update_interval_ms);

    const cameraInterval = setInterval(() => {
      const frame = generateDemoCameraFrame(true);
      setCameraFrame(frame);
      setCameraStatus(generateDemoCameraStatus(true));
      
      const detection = generateDemoAIDetection(frame.id, true);
      setAIDetection(detection);
      setAIDetectionHistory(prev => [...prev.slice(-49), {
        id: detection.id,
        timestamp: detection.timestamp,
        accumulation_level: detection.accumulation_level,
        detection_count: detection.detections.length,
        categories: detection.detections.map(d => d.class_name),
        max_confidence: detection.confidence,
      }]);
      
      const currentFlow = flowReading?.flow_rate_lpm || 0;
      const previousFlow = flowHistory[flowHistory.length - 2]?.flow_rate_lpm || currentFlow;
      const wasteEvent = generateDemoWasteAccumulationEvent(detection, currentFlow, previousFlow, true);
      setWasteAccumulationEvent(wasteEvent);
      
      const overloadEvent = generateDemoOverloadingDetection(frame.id, detection, currentFlow, true);
      if (overloadEvent) {
        setOverloadingDetection(overloadEvent);
        setOverloadingHistory(prev => [overloadEvent, ...prev.slice(-19)]);
      }
    }, demoConfig.update_interval_ms * 2.5); // AI runs less frequently

    const filterInterval = setInterval(() => {
      setPrimaryFilter(generateDemoFilterStatus('primary', true));
      setSecondaryFilter(generateDemoFilterStatus('secondary', true));
    }, 30000);

    const mechanicalInterval = setInterval(() => {
      const components = generateDemoMechanicalComponents(true);
      setMechanicalComponents(components);
      
      // Randomly trigger operations
      if (Math.random() < 0.1) {
        const comp = components[Math.floor(Math.random() * components.length)];
        const op = generateDemoMechanicalOperation(comp.component_id, true);
        setMechanicalOperations(prev => [op, ...prev.slice(-49)]);
        setMechanicalHistory(prev => [{
          id: op.id,
          timestamp: op.timestamp,
          component_id: op.component_id,
          operation_type: op.operation_type,
          status: op.status,
          duration_ms: op.duration_ms,
        }, ...prev.slice(-99)]);
      }
    }, 10000);

    const healthInterval = setInterval(() => {
      setSystemHealth(generateDemoSystemHealth(true));
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(cameraInterval);
      clearInterval(filterInterval);
      clearInterval(mechanicalInterval);
      clearInterval(healthInterval);
    };
  }, [isDemoMode, flowReading, flowHistory]);

  // Actions
  const setDemoMode = useCallback((enabled: boolean) => {
    setIsDemoMode(enabled);
    toggleDemoMode(enabled);
  }, [toggleDemoMode]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(a => 
      a.id === alertId ? { ...a, status: 'acknowledged', acknowledged_by: 'current_user', acknowledged_at: new Date().toISOString() } : a
    ));
    emit('alert:acknowledge', { alertId });
  }, [emit]);

  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(a => 
      a.id === alertId ? { ...a, status: 'resolved', resolved_by: 'current_user', resolved_at: new Date().toISOString() } : a
    ));
    emit('alert:resolve', { alertId });
  }, [emit]);

  const triggerMechanicalOperation = useCallback((componentId: string, operationType: MechanicalOperation['operation_type']) => {
    const component = mechanicalComponents.find(c => c.component_id === componentId);
    if (!component) return;
    
    const operation: MechanicalOperation = {
      id: `mech-op-${Date.now()}`,
      timestamp: new Date().toISOString(),
      component_id: componentId,
      operation_type: operationType,
      status: 'in_progress',
      duration_ms: 0,
      error_message: null,
      initiated_by: 'manual',
      is_demo: isDemoMode,
    };
    
    setMechanicalOperations(prev => [operation, ...prev]);
    emit('mechanical:trigger', { componentId, operationType });
  }, [mechanicalComponents, emit, isDemoMode]);

  const confirmChamberEmptying = useCallback(() => {
    setChamberData(prev => prev ? { 
      ...prev, 
      manual_removal_confirmed: true,
      last_emptied: new Date().toISOString(),
      cleaning_required: false,
    } : null);
    emit('chamber:confirm_emptied', {});
  }, [emit]);

  const updateSettings = useCallback((newSettings: Partial<SystemSettings>) => {
    setSettings(prev => prev ? { ...prev, ...newSettings } : null);
    emit('settings:update', newSettings);
  }, [emit]);

  // Demo simulation functions
  const simulateUltrasonicReading = useCallback(() => {
    const reading = generateDemoUltrasonicReading(true);
    setUltrasonicReading(reading);
    setChamberData(generateDemoChamberData(reading, true));
  }, []);

  const simulateFlowReading = useCallback(() => {
    const reading = generateDemoFlowReading(true, previousFlowPulseCount.current);
    previousFlowPulseCount.current = reading.pulse_count;
    setFlowReading(reading);
  }, []);

  const simulateAIDetection = useCallback(() => {
    const frame = generateDemoCameraFrame(true);
    setCameraFrame(frame);
    const detection = generateDemoAIDetection(frame.id, true);
    setAIDetection(detection);
  }, []);

  const simulateOverloadingEvent = useCallback(() => {
    const frame = generateDemoCameraFrame(true);
    const detection: AIDetection = {
      ...generateDemoAIDetection(frame.id, true),
      accumulation_level: 'overloading',
      detections: [
        { class_id: 0, class_name: 'plastic_bottle', confidence: 0.95, bbox: [0.2, 0.3, 0.3, 0.4] },
        { class_id: 2, class_name: 'solid_debris', confidence: 0.92, bbox: [0.5, 0.4, 0.25, 0.3] },
        { class_id: 4, class_name: 'leaves', confidence: 0.88, bbox: [0.1, 0.1, 0.4, 0.2] },
      ],
    };
    setAIDetection(detection);
    
    const overloadEvent = generateDemoOverloadingDetection(frame.id, detection, 0.5, true);
    if (overloadEvent) {
      setOverloadingDetection(overloadEvent);
      setOverloadingHistory(prev => [overloadEvent, ...prev.slice(-19)]);
    }
  }, []);

  return (
    <DataContext.Provider value={{
      isDemoMode,
      setDemoMode,
      ultrasonicReading,
      flowReading,
      esp32Status,
      cameraFrame,
      cameraStatus,
      aiDetection,
      aiModelStatus,
      wasteAccumulationEvent,
      overloadingDetection,
      overloadingHistory,
      primaryFilter,
      secondaryFilter,
      mechanicalComponents,
      mechanicalOperations,
      chamberData,
      alerts,
      unreadAlertsCount,
      systemHealth,
      devices,
      settings,
      flowHistory,
      ultrasonicHistory,
      aiDetectionHistory,
      overloadingIncidents,
      mechanicalHistory,
      chamberHistory,
      acknowledgeAlert,
      resolveAlert,
      triggerMechanicalOperation,
      confirmChamberEmptying,
      updateSettings,
      simulateUltrasonicReading,
      simulateFlowReading,
      simulateAIDetection,
      simulateOverloadingEvent,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}