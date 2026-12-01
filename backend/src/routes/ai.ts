import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const aiDetectionSchema = z.object({
  frame_id: z.string(),
  detections: z.array(z.object({
    class_id: z.number(),
    class_name: z.string(),
    confidence: z.number().min(0).max(1),
    bbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  })),
  accumulation_level: z.enum(['normal', 'moderate', 'high', 'overloading']),
  confidence: z.number().min(0).max(1),
  processing_time_ms: z.number().min(0),
  model_version: z.string(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const aiModelStatusSchema = z.object({
  model_id: z.string(),
  connection_status: z.enum(['connected', 'connecting', 'disconnected', 'error']),
  model_version: z.string(),
  classes: z.array(z.string()),
  last_inference: z.string().datetime().nullable().optional(),
  avg_inference_time_ms: z.number().min(0),
  error_message: z.string().nullable().optional(),
  is_demo: z.boolean().optional(),
});

const wasteAccumulationSchema = z.object({
  accumulation_level: z.enum(['normal', 'moderate', 'high', 'overloading']),
  current_flow_rate: z.number().min(0),
  previous_flow_rate: z.number().min(0),
  flow_change_percent: z.number(),
  ai_detection_id: z.string().nullable().optional(),
  blockage_risk: z.enum(['none', 'low', 'medium', 'high', 'confirmed']),
  recommended_action: z.string(),
  sensor_validation: z.boolean(),
  persistence_check: z.boolean(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const overloadingDetectionSchema = z.object({
  camera_frame_id: z.string(),
  ai_detection_id: z.string(),
  accumulation_level: z.enum(['normal', 'moderate', 'high', 'overloading']),
  detected_categories: z.array(z.string()),
  max_confidence: z.number().min(0).max(1),
  flow_rate_at_detection: z.number().min(0),
  is_confirmed: z.boolean(),
  acknowledged: z.boolean().optional(),
  resolved: z.boolean().optional(),
  resolved_at: z.string().datetime().nullable().optional(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const aiDetections: any[] = [];
const aiModelStatuses: any[] = [];
const wasteAccumulationEvents: any[] = [];
const overloadingDetections: any[] = [];

router.post('/detection', (req: Request, res: Response) => {
  const result = aiDetectionSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid AI detection', details: result.error.errors });
  }

  const detection = {
    ...result.data,
    id: `ai-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  aiDetections.push(detection);
  if (aiDetections.length > 5000) aiDetections.shift();

  res.json({ success: true, data: detection });
});

router.get('/detection', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const offset = parseInt(req.query.offset as string) || 0;
  const data = aiDetections.slice(-limit - offset, aiDetections.length - offset || undefined);
  res.json({ success: true, data, total: aiDetections.length });
});

router.get('/detection/latest', (req: Request, res: Response) => {
  const latest = aiDetections[aiDetections.length - 1] || null;
  res.json({ success: true, data: latest });
});

router.post('/status', (req: Request, res: Response) => {
  const result = aiModelStatusSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid AI model status', details: result.error.errors });
  }

  const status = {
    ...result.data,
    timestamp: new Date().toISOString(),
  };

  const existingIndex = aiModelStatuses.findIndex(s => s.model_id === status.model_id);
  if (existingIndex >= 0) {
    aiModelStatuses[existingIndex] = status;
  } else {
    aiModelStatuses.push(status);
  }

  res.json({ success: true, data: status });
});

router.get('/status', (req: Request, res: Response) => {
  res.json({ success: true, data: aiModelStatuses });
});

router.post('/waste-accumulation', (req: Request, res: Response) => {
  const result = wasteAccumulationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid waste accumulation event', details: result.error.errors });
  }

  const event = {
    ...result.data,
    id: `waste-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  wasteAccumulationEvents.push(event);
  if (wasteAccumulationEvents.length > 5000) wasteAccumulationEvents.shift();

  res.json({ success: true, data: event });
});

router.get('/waste-accumulation', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const data = wasteAccumulationEvents.slice(-limit);
  res.json({ success: true, data, total: wasteAccumulationEvents.length });
});

router.post('/overloading', (req: Request, res: Response) => {
  const result = overloadingDetectionSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid overloading detection', details: result.error.errors });
  }

  const detection = {
    ...result.data,
    id: `overload-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
    acknowledged: result.data.acknowledged || false,
    resolved: result.data.resolved || false,
    resolved_at: result.data.resolved_at || null,
  };

  overloadingDetections.push(detection);
  if (overloadingDetections.length > 1000) overloadingDetections.shift();

  res.json({ success: true, data: detection });
});

router.get('/overloading', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const data = overloadingDetections.slice(-limit);
  res.json({ success: true, data, total: overloadingDetections.length });
});

router.patch('/overloading/:id/acknowledge', (req: Request, res: Response) => {
  const detection = overloadingDetections.find(d => d.id === req.params.id);
  if (!detection) {
    return res.status(404).json({ error: 'Detection not found' });
  }
  detection.acknowledged = true;
  res.json({ success: true, data: detection });
});

router.patch('/overloading/:id/resolve', (req: Request, res: Response) => {
  const detection = overloadingDetections.find(d => d.id === req.params.id);
  if (!detection) {
    return res.status(404).json({ error: 'Detection not found' });
  }
  detection.resolved = true;
  detection.resolved_at = new Date().toISOString();
  res.json({ success: true, data: detection });
});

export { router as aiRoutes };