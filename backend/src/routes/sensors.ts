import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

// Validation schemas
const ultrasonicReadingSchema = z.object({
  device_id: z.string(),
  distance_cm: z.number().min(0).max(1000),
  fill_percentage: z.number().min(0).max(100),
  remaining_capacity_cm: z.number().min(0),
  chamber_status: z.enum(['normal', 'filling', 'nearly_full', 'full']),
  sensor_status: z.enum(['online', 'offline', 'error', 'calibrating']),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const flowReadingSchema = z.object({
  device_id: z.string(),
  pulse_count: z.number().min(0),
  flow_rate_lpm: z.number().min(0),
  total_volume_l: z.number().min(0),
  flow_status: z.enum(['normal', 'low', 'zero', 'abnormal']),
  sensor_status: z.enum(['online', 'offline', 'error', 'calibrating']),
  conversion_factor: z.number().positive(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const esp32StatusSchema = z.object({
  device_id: z.string(),
  connection_status: z.enum(['connected', 'connecting', 'disconnected', 'error']),
  wifi_connected: z.boolean(),
  wifi_rssi: z.number().optional(),
  last_communication: z.string().datetime().optional(),
  uptime_seconds: z.number().min(0),
  free_heap: z.number().min(0),
  sensor_communication: z.object({
    ultrasonic: z.enum(['online', 'offline', 'error', 'calibrating']),
    flow: z.enum(['online', 'offline', 'error', 'calibrating']),
  }),
  controller_errors: z.array(z.string()),
  firmware_version: z.string(),
  is_demo: z.boolean().optional(),
});

// In-memory storage (replace with database in production)
const ultrasonicReadings: any[] = [];
const flowReadings: any[] = [];
const esp32Statuses: any[] = [];

// Ultrasonic Sensor Routes
router.post('/ultrasonic', (req: Request, res: Response) => {
  const result = ultrasonicReadingSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid ultrasonic reading', details: result.error.errors });
  }

  const reading = {
    ...result.data,
    id: `ultra-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  ultrasonicReadings.push(reading);
  if (ultrasonicReadings.length > 10000) ultrasonicReadings.shift();

  res.json({ success: true, data: reading });
});

router.get('/ultrasonic', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const offset = parseInt(req.query.offset as string) || 0;
  const data = ultrasonicReadings.slice(-limit - offset, ultrasonicReadings.length - offset || undefined);
  res.json({ success: true, data, total: ultrasonicReadings.length });
});

router.get('/ultrasonic/latest', (req: Request, res: Response) => {
  const latest = ultrasonicReadings[ultrasonicReadings.length - 1] || null;
  res.json({ success: true, data: latest });
});

// Flow Sensor Routes
router.post('/flow', (req: Request, res: Response) => {
  const result = flowReadingSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid flow reading', details: result.error.errors });
  }

  const reading = {
    ...result.data,
    id: `flow-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  flowReadings.push(reading);
  if (flowReadings.length > 10000) flowReadings.shift();

  res.json({ success: true, data: reading });
});

router.get('/flow', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const offset = parseInt(req.query.offset as string) || 0;
  const data = flowReadings.slice(-limit - offset, flowReadings.length - offset || undefined);
  res.json({ success: true, data, total: flowReadings.length });
});

router.get('/flow/latest', (req: Request, res: Response) => {
  const latest = flowReadings[flowReadings.length - 1] || null;
  res.json({ success: true, data: latest });
});

// ESP32 Controller Routes
router.post('/esp32', (req: Request, res: Response) => {
  const result = esp32StatusSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid ESP32 status', details: result.error.errors });
  }

  const status = {
    ...result.data,
    timestamp: new Date().toISOString(),
  };

  // Keep only latest status per device
  const existingIndex = esp32Statuses.findIndex(s => s.device_id === status.device_id);
  if (existingIndex >= 0) {
    esp32Statuses[existingIndex] = status;
  } else {
    esp32Statuses.push(status);
  }

  res.json({ success: true, data: status });
});

router.get('/esp32', (req: Request, res: Response) => {
  res.json({ success: true, data: esp32Statuses });
});

router.get('/esp32/:deviceId', (req: Request, res: Response) => {
  const status = esp32Statuses.find(s => s.device_id === req.params.deviceId);
  if (!status) {
    return res.status(404).json({ error: 'Device not found' });
  }
  res.json({ success: true, data: status });
});

export { router as sensorRoutes };