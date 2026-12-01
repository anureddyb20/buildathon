import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const deviceSchema = z.object({
  device_id: z.string(),
  name: z.string(),
  type: z.enum(['esp32', 'camera', 'ai_server', 'sensor_ultrasonic', 'sensor_flow', 'servo_mg996r', 'servo_sg90']),
  status: z.enum(['connected', 'connecting', 'disconnected', 'error']),
  location: z.string(),
  firmware_version: z.string(),
  last_seen: z.string().datetime().optional(),
  configuration: z.record(z.unknown()).optional(),
  is_demo: z.boolean().optional(),
});

const devicesStore: any[] = [
  {
    device_id: 'ESP32-DRAINAGE-001',
    name: 'Main Controller (ESP32)',
    type: 'esp32',
    status: 'connected',
    location: 'Drainage Station Alpha',
    firmware_version: '2.1.0',
    last_seen: new Date().toISOString(),
    configuration: { wifi_ssid: 'DrainageNet', mqtt_enabled: true },
    is_demo: true,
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
    is_demo: true,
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
    is_demo: true,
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
    is_demo: true,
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
    is_demo: true,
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
    is_demo: true,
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
    is_demo: true,
  },
];

router.get('/', (req: Request, res: Response) => {
  res.json({ success: true, data: devicesStore });
});

router.get('/:deviceId', (req: Request, res: Response) => {
  const device = devicesStore.find(d => d.device_id === req.params.deviceId);
  if (!device) {
    return res.status(404).json({ error: 'Device not found' });
  }
  res.json({ success: true, data: device });
});

router.post('/', (req: Request, res: Response) => {
  const result = deviceSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid device', details: result.error.errors });
  }

  const device = {
    ...result.data,
    last_seen: new Date().toISOString(),
  };

  devicesStore.push(device);
  res.json({ success: true, data: device });
});

router.patch('/:deviceId', (req: Request, res: Response) => {
  const device = devicesStore.find(d => d.device_id === req.params.deviceId);
  if (!device) {
    return res.status(404).json({ error: 'Device not found' });
  }

  Object.assign(device, req.body);
  device.last_seen = new Date().toISOString();

  res.json({ success: true, data: device });
});

router.delete('/:deviceId', (req: Request, res: Response) => {
  const index = devicesStore.findIndex(d => d.device_id === req.params.deviceId);
  if (index === -1) {
    return res.status(404).json({ error: 'Device not found' });
  }
  devicesStore.splice(index, 1);
  res.json({ success: true, message: 'Device deleted' });
});

router.post('/:deviceId/heartbeat', (req: Request, res: Response) => {
  const device = devicesStore.find(d => d.device_id === req.params.deviceId);
  if (!device) {
    return res.status(404).json({ error: 'Device not found' });
  }

  device.last_seen = new Date().toISOString();
  device.status = 'connected';

  res.json({ success: true, data: device });
});

export { router as deviceRoutes };