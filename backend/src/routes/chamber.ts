import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const chamberDataSchema = z.object({
  chamber_id: z.string(),
  ultrasonic_reading: z.object({
    id: z.string(),
    timestamp: z.string().datetime(),
    distance_cm: z.number().min(0),
    fill_percentage: z.number().min(0).max(100),
    remaining_capacity_cm: z.number().min(0),
    chamber_status: z.enum(['normal', 'filling', 'nearly_full', 'full']),
    sensor_status: z.enum(['online', 'offline', 'error', 'calibrating']),
    is_demo: z.boolean().optional(),
  }).nullable(),
  capacity_liters: z.number().positive(),
  current_volume_liters: z.number().min(0),
  fill_percentage: z.number().min(0).max(100),
  condition: z.enum(['normal', 'filling', 'nearly_full', 'full']),
  last_emptied: z.string().datetime().nullable().optional(),
  cleaning_required: z.boolean(),
  manual_removal_confirmed: z.boolean(),
  is_demo: z.boolean().optional(),
});

const chamberHistorySchema = z.object({
  chamber_id: z.string(),
  fill_percentage: z.number().min(0).max(100),
  action: z.enum(['filled', 'emptied', 'cleaned', 'threshold_reached']),
  volume_liters: z.number().min(0),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const chamberDataStore: any[] = [];
const chamberHistoryStore: any[] = [];

router.post('/status', (req: Request, res: Response) => {
  const result = chamberDataSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid chamber data', details: result.error.errors });
  }

  const data = {
    ...result.data,
    timestamp: new Date().toISOString(),
  };

  const existingIndex = chamberDataStore.findIndex(c => c.chamber_id === data.chamber_id);
  if (existingIndex >= 0) {
    chamberDataStore[existingIndex] = data;
  } else {
    chamberDataStore.push(data);
  }

  res.json({ success: true, data });
});

router.get('/status', (req: Request, res: Response) => {
  res.json({ success: true, data: chamberDataStore });
});

router.get('/status/:chamberId', (req: Request, res: Response) => {
  const data = chamberDataStore.find(c => c.chamber_id === req.params.chamberId);
  if (!data) {
    return res.status(404).json({ error: 'Chamber not found' });
  }
  res.json({ success: true, data: data });
});

router.post('/history', (req: Request, res: Response) => {
  const result = chamberHistorySchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid chamber history', details: result.error.errors });
  }

  const history = {
    ...result.data,
    id: `chamber-hist-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  chamberHistoryStore.push(history);
  if (chamberHistoryStore.length > 10000) chamberHistoryStore.shift();

  res.json({ success: true, data: history });
});

router.get('/history', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const data = chamberHistoryStore.slice(-limit);
  res.json({ success: true, data, total: chamberHistoryStore.length });
});

router.post('/confirm-emptied', (req: Request, res: Response) => {
  const { chamber_id } = req.body;
  if (!chamber_id) {
    return res.status(400).json({ error: 'Missing chamber_id' });
  }

  const chamber = chamberDataStore.find(c => c.chamber_id === chamber_id);
  if (!chamber) {
    return res.status(404).json({ error: 'Chamber not found' });
  }

  chamber.manual_removal_confirmed = true;
  chamber.last_emptied = new Date().toISOString();
  chamber.cleaning_required = false;
  chamber.fill_percentage = 0;
  chamber.current_volume_liters = 0;
  chamber.condition = 'normal';

  // Add to history
  chamberHistoryStore.push({
    id: `chamber-hist-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    fill_percentage: 0,
    action: 'emptied',
    volume_liters: 0,
    is_demo: chamber.is_demo,
  });

  res.json({ success: true, data: chamber });
});

export { router as chamberRoutes };