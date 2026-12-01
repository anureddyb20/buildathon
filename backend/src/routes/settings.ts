import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const settingsSchema = z.object({
  demo_mode: z.enum(['enabled', 'disabled', 'partial']).optional(),
  thresholds: z.object({
    chamber_nearly_full: z.number().min(0).max(100).optional(),
    chamber_full: z.number().min(0).max(100).optional(),
    flow_low_threshold: z.number().min(0).optional(),
    flow_zero_threshold: z.number().min(0).optional(),
    accumulation_moderate: z.number().min(0).max(1).optional(),
    accumulation_high: z.number().min(0).max(1).optional(),
    accumulation_overloading: z.number().min(0).max(1).optional(),
    flow_change_alert: z.number().min(0).max(100).optional(),
    persistence_check_count: z.number().min(1).max(10).optional(),
  }).optional(),
  notifications: z.object({
    email_enabled: z.boolean().optional(),
    sms_enabled: z.boolean().optional(),
    push_enabled: z.boolean().optional(),
    critical_only: z.boolean().optional(),
  }).optional(),
  camera: z.object({
    stream_enabled: z.boolean().optional(),
    snapshot_interval: z.number().min(5).max(3600).optional(),
    resolution: z.string().optional(),
  }).optional(),
  ai: z.object({
    detection_interval: z.number().min(1).max(60).optional(),
    confidence_threshold: z.number().min(0).max(1).optional(),
    model_path: z.string().optional(),
  }).optional(),
  mechanical: z.object({
    auto_cycle_enabled: z.boolean().optional(),
    cycle_interval_minutes: z.number().min(5).max(1440).optional(),
    safety_confirmation_required: z.boolean().optional(),
  }).optional(),
  maintenance: z.object({
    filter_inspection_interval_days: z.number().min(1).max(90).optional(),
    chamber_cleaning_reminder_threshold: z.number().min(0).max(100).optional(),
  }).optional(),
});

let currentSettings = {
  demo_mode: 'enabled' as const,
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
};

router.get('/', (req: Request, res: Response) => {
  res.json({ success: true, data: currentSettings });
});

router.patch('/', (req: Request, res: Response) => {
  const result = settingsSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid settings', details: result.error.errors });
  }

  // Deep merge settings
  currentSettings = deepMerge(currentSettings, result.data);
  res.json({ success: true, data: currentSettings });
});

router.post('/reset', (req: Request, res: Response) => {
  currentSettings = {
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
  };
  res.json({ success: true, data: currentSettings });
});

function deepMerge(target: any, source: any): any {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export { router as settingsRoutes };