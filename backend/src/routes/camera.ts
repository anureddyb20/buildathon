import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const cameraFrameSchema = z.object({
  camera_id: z.string(),
  image_url: z.string().url(),
  width: z.number().positive(),
  height: z.number().positive(),
  camera_status: z.enum(['connected', 'connecting', 'disconnected', 'error']),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const cameraStatusSchema = z.object({
  camera_id: z.string(),
  connection_status: z.enum(['connected', 'connecting', 'disconnected', 'error']),
  stream_url: z.string().url().nullable().optional(),
  last_frame: z.string().datetime().nullable().optional(),
  fps: z.number().min(0),
  resolution: z.string(),
  error_message: z.string().nullable().optional(),
  is_demo: z.boolean().optional(),
});

const cameraFrames: any[] = [];
const cameraStatuses: any[] = [];

router.post('/frame', (req: Request, res: Response) => {
  const result = cameraFrameSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid camera frame', details: result.error.errors });
  }

  const frame = {
    ...result.data,
    id: `frame-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  cameraFrames.push(frame);
  if (cameraFrames.length > 1000) cameraFrames.shift();

  res.json({ success: true, data: frame });
});

router.get('/frame/latest', (req: Request, res: Response) => {
  const latest = cameraFrames[cameraFrames.length - 1] || null;
  res.json({ success: true, data: latest });
});

router.post('/status', (req: Request, res: Response) => {
  const result = cameraStatusSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid camera status', details: result.error.errors });
  }

  const status = {
    ...result.data,
    timestamp: new Date().toISOString(),
  };

  const existingIndex = cameraStatuses.findIndex(s => s.camera_id === status.camera_id);
  if (existingIndex >= 0) {
    cameraStatuses[existingIndex] = status;
  } else {
    cameraStatuses.push(status);
  }

  res.json({ success: true, data: status });
});

router.get('/status', (req: Request, res: Response) => {
  res.json({ success: true, data: cameraStatuses });
});

router.get('/status/:cameraId', (req: Request, res: Response) => {
  const status = cameraStatuses.find(s => s.camera_id === req.params.cameraId);
  if (!status) {
    return res.status(404).json({ error: 'Camera not found' });
  }
  res.json({ success: true, data: status });
});

export { router as cameraRoutes };