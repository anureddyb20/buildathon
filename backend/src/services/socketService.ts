import { Server, Socket } from 'socket.io';

interface DemoDataConfig {
  enabled: boolean;
  interval: NodeJS.Timeout | null;
}

let demoConfig: DemoDataConfig = {
  enabled: true,
  interval: null,
};

export function setupSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    socket.on('demo:request_data', () => {
      // Send current demo data snapshot
      socket.emit('demo:data_snapshot', {
        timestamp: new Date().toISOString(),
        message: 'Demo data snapshot requested',
      });
    });

    socket.on('demo:toggle', (data: { enabled: boolean }) => {
      demoConfig.enabled = data.enabled;
      if (data.enabled) {
        startDemoSimulation(io);
      } else {
        stopDemoSimulation();
      }
      socket.emit('demo:toggled', { enabled: data.enabled });
    });

    socket.on('mechanical:trigger', (data: { componentId: string; operationType: string }) => {
      // Broadcast mechanical trigger to all clients
      io.emit('mechanical:triggered', {
        componentId: data.componentId,
        operationType: data.operationType,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('alert:acknowledge', (data: { alertId: string }) => {
      io.emit('alert:acknowledged', {
        alertId: data.alertId,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('alert:resolve', (data: { alertId: string }) => {
      io.emit('alert:resolved', {
        alertId: data.alertId,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('chamber:confirm_emptied', () => {
      io.emit('chamber:emptied', {
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('settings:update', (data: any) => {
      io.emit('settings:updated', data);
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Client disconnected: ${socket.id} (${reason})`);
    });

    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });
}

export function startDemoSimulation(io: Server) {
  if (demoConfig.interval) {
    clearInterval(demoConfig.interval);
  }

  demoConfig.interval = setInterval(() => {
    if (!demoConfig.enabled) return;

    // Simulate sensor readings
    io.emit('sensor:ultrasonic', generateMockUltrasonicReading());
    io.emit('sensor:flow', generateMockFlowReading());
    io.emit('esp32:status', generateMockESP32Status());

    // Simulate camera and AI (less frequent)
    if (Math.random() < 0.3) {
      const frame = generateMockCameraFrame();
      io.emit('camera:frame', frame);
      io.emit('camera:status', generateMockCameraStatus());
      
      const detection = generateMockAIDetection(frame.id);
      io.emit('ai:detection', detection);
      io.emit('ai:status', generateMockAIModelStatus());
    }
  }, 2000);

  console.log('🎮 Demo simulation started');
}

export function stopDemoSimulation() {
  if (demoConfig.interval) {
    clearInterval(demoConfig.interval);
    demoConfig.interval = null;
    console.log('🎮 Demo simulation stopped');
  }
}

function generateMockUltrasonicReading() {
  const timeFactor = (Date.now() / 100000) % 1;
  const baseDistance = 45 + Math.sin(timeFactor * Math.PI * 2) * 20;
  const noise = (Math.random() - 0.5) * 2;
  const distance_cm = Math.max(5, Math.min(55, baseDistance + noise));
  const fill_percentage = Math.max(0, Math.min(100, ((55 - distance_cm) / 50) * 100));
  
  let chamber_status: 'normal' | 'filling' | 'nearly_full' | 'full' = 'normal';
  if (fill_percentage >= 90) chamber_status = 'full';
  else if (fill_percentage >= 75) chamber_status = 'nearly_full';
  else if (fill_percentage >= 30) chamber_status = 'filling';

  return {
    id: `ultra-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    distance_cm: Number(distance_cm.toFixed(1)),
    fill_percentage: Number(fill_percentage.toFixed(1)),
    remaining_capacity_cm: Number(Math.max(0, distance_cm - 5).toFixed(1)),
    chamber_status,
    sensor_status: 'online',
    is_demo: true,
  };
}

function generateMockFlowReading() {
  const hour = new Date().getHours();
  const isPeakHours = (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 21);
  const baseFlow = isPeakHours ? 15 + Math.random() * 10 : 3 + Math.random() * 5;
  const anomaly = Math.random() < 0.02 ? 0 : 1;
  const flow_rate_lpm = baseFlow * anomaly;
  
  let flow_status: 'normal' | 'low' | 'zero' | 'abnormal' = 'normal';
  if (flow_rate_lpm === 0) flow_status = 'zero';
  else if (flow_rate_lpm < 2) flow_status = 'low';
  else if (flow_rate_lpm > 50) flow_status = 'abnormal';

  return {
    id: `flow-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    pulse_count: Math.floor(Math.random() * 1000000),
    flow_rate_lpm: Number(flow_rate_lpm.toFixed(2)),
    total_volume_l: Number((Math.random() * 10000).toFixed(3)),
    flow_status,
    sensor_status: 'online',
    conversion_factor: 450,
    is_demo: true,
  };
}

function generateMockESP32Status() {
  return {
    device_id: 'ESP32-DRAINAGE-001',
    connection_status: 'connected',
    wifi_connected: true,
    wifi_rssi: -45 - Math.floor(Math.random() * 20),
    last_communication: new Date().toISOString(),
    uptime_seconds: Math.floor(Date.now() / 1000) % 86400,
    free_heap: 180000 + Math.floor(Math.random() * 20000),
    sensor_communication: {
      ultrasonic: 'online',
      flow: 'online',
    },
    controller_errors: [],
    firmware_version: '2.1.0',
    is_demo: true,
  };
}

function generateMockCameraFrame() {
  return {
    id: `frame-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    image_url: `/demo/camera-frame-${Math.floor(Math.random() * 5) + 1}.jpg`,
    width: 640,
    height: 480,
    camera_status: 'connected',
    is_demo: true,
  };
}

function generateMockCameraStatus() {
  return {
    camera_id: 'CAM-DRAINAGE-001',
    connection_status: 'connected',
    stream_url: 'http://localhost:8001/stream',
    last_frame: new Date().toISOString(),
    fps: 15,
    resolution: '640x480',
    error_message: null,
    is_demo: true,
  };
}

function generateMockAIDetection(frameId: string) {
  const levels = ['normal', 'moderate', 'high', 'overloading'] as const;
  const weights = [0.5, 0.3, 0.15, 0.05];
  const random = Math.random();
  let level = 'normal';
  let cumulative = 0;
  
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (random <= cumulative) {
      level = levels[i];
      break;
    }
  }

  const categories = ['plastic_bottle', 'plastic_bag', 'paper', 'leaves', 'solid_debris', 'organic_waste', 'metal_can', 'styrofoam'];
  const detectionCount = level === 'normal' ? Math.floor(Math.random() * 2) : 
                         level === 'moderate' ? 1 + Math.floor(Math.random() * 3) :
                         level === 'high' ? 3 + Math.floor(Math.random() * 4) :
                         5 + Math.floor(Math.random() * 5);

  const detections = [];
  for (let i = 0; i < detectionCount; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    detections.push({
      class_id: categories.indexOf(category),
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
    accumulation_level: level,
    confidence: detections.length > 0 ? detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length : 0,
    processing_time_ms: 45 + Math.floor(Math.random() * 30),
    model_version: 'yolov8n-drainage-v1.2',
    is_demo: true,
  };
}

function generateMockAIModelStatus() {
  return {
    model_id: 'yolov8n-drainage-v1.2',
    connection_status: 'connected',
    model_version: '1.2.0',
    classes: ['plastic_bottle', 'plastic_bag', 'paper', 'leaves', 'solid_debris', 'organic_waste', 'metal_can', 'styrofoam'],
    last_inference: new Date().toISOString(),
    avg_inference_time_ms: 52,
    error_message: null,
    is_demo: true,
  };
}