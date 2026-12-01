import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const alertSchema = z.object({
  title: z.string(),
  description: z.string(),
  severity: z.enum(['info', 'warning', 'critical']),
  source_component: z.string(),
  source_id: z.string(),
  status: z.enum(['active', 'acknowledged', 'resolved']).optional(),
  acknowledged_by: z.string().nullable().optional(),
  acknowledged_at: z.string().datetime().nullable().optional(),
  resolved_by: z.string().nullable().optional(),
  resolved_at: z.string().datetime().nullable().optional(),
  metadata: z.record(z.unknown()).optional(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const alertsStore: any[] = [];

router.post('/', (req: Request, res: Response) => {
  const result = alertSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid alert', details: result.error.errors });
  }

  const alert = {
    ...result.data,
    id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
    status: result.data.status || 'active',
    metadata: result.data.metadata || {},
  };

  alertsStore.push(alert);
  if (alertsStore.length > 10000) alertsStore.shift();

  res.json({ success: true, data: alert });
});

router.get('/', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const offset = parseInt(req.query.offset as string) || 0;
  const severity = req.query.severity as string;
  const status = req.query.status as string;
  const component = req.query.component as string;

  let filtered = [...alertsStore];

  if (severity && severity !== 'all') {
    filtered = filtered.filter(a => a.severity === severity);
  }
  if (status && status !== 'all') {
    filtered = filtered.filter(a => a.status === status);
  }
  if (component && component !== 'all') {
    filtered = filtered.filter(a => a.source_component === component);
  }

  // Sort by timestamp descending
  filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const data = filtered.slice(offset, offset + limit);
  res.json({ success: true, data, total: filtered.length });
});

router.get('/stats', (req: Request, res: Response) => {
  const stats = {
    total: alertsStore.length,
    critical: alertsStore.filter(a => a.severity === 'critical').length,
    warning: alertsStore.filter(a => a.severity === 'warning').length,
    info: alertsStore.filter(a => a.severity === 'info').length,
    active: alertsStore.filter(a => a.status === 'active').length,
    acknowledged: alertsStore.filter(a => a.status === 'acknowledged').length,
    resolved: alertsStore.filter(a => a.status === 'resolved').length,
  };
  res.json({ success: true, data: stats });
});

router.get('/:id', (req: Request, res: Response) => {
  const alert = alertsStore.find(a => a.id === req.params.id);
  if (!alert) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  res.json({ success: true, data: alert });
});

router.patch('/:id/acknowledge', (req: Request, res: Response) => {
  const alert = alertsStore.find(a => a.id === req.params.id);
  if (!alert) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  alert.status = 'acknowledged';
  alert.acknowledged_by = req.body.acknowledged_by || 'unknown';
  alert.acknowledged_at = new Date().toISOString();
  res.json({ success: true, data: alert });
});

router.patch('/:id/resolve', (req: Request, res: Response) => {
  const alert = alertsStore.find(a => a.id === req.params.id);
  if (!alert) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  alert.status = 'resolved';
  alert.resolved_by = req.body.resolved_by || 'unknown';
  alert.resolved_at = new Date().toISOString();
  res.json({ success: true, data: alert });
});

router.delete('/:id', (req: Request, res: Response) => {
  const index = alertsStore.findIndex(a => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  alertsStore.splice(index, 1);
  res.json({ success: true, message: 'Alert deleted' });
});

export { router as alertRoutes };