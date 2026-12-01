import { Router, Request, Response } from 'express';
import { z } from 'zod';

const router = Router();

const mechanicalComponentSchema = z.object({
  component_id: z.string(),
  name: z.string(),
  type: z.enum(['servo_mg996r', 'servo_sg90', 'rake_pusher', 'bypass_mechanism']),
  status: z.enum(['idle', 'operating', 'fault', 'maintenance']),
  current_position: z.number().min(0).max(180),
  target_position: z.number().min(0).max(180).nullable().optional(),
  total_cycles: z.number().min(0),
  last_operation: z.string().datetime().nullable().optional(),
  fault_message: z.string().nullable().optional(),
  is_demo: z.boolean().optional(),
});

const mechanicalOperationSchema = z.object({
  component_id: z.string(),
  operation_type: z.enum(['auto_cycle', 'manual_trigger', 'maintenance', 'emergency']),
  status: z.enum(['completed', 'failed', 'in_progress']),
  duration_ms: z.number().min(0),
  error_message: z.string().nullable().optional(),
  initiated_by: z.string(),
  timestamp: z.string().datetime().optional(),
  is_demo: z.boolean().optional(),
});

const mechanicalComponents: any[] = [];
const mechanicalOperations: any[] = [];

router.post('/component', (req: Request, res: Response) => {
  const result = mechanicalComponentSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid mechanical component', details: result.error.errors });
  }

  const component = {
    ...result.data,
    timestamp: new Date().toISOString(),
  };

  const existingIndex = mechanicalComponents.findIndex(c => c.component_id === component.component_id);
  if (existingIndex >= 0) {
    mechanicalComponents[existingIndex] = component;
  } else {
    mechanicalComponents.push(component);
  }

  res.json({ success: true, data: component });
});

router.get('/components', (req: Request, res: Response) => {
  res.json({ success: true, data: mechanicalComponents });
});

router.get('/components/:componentId', (req: Request, res: Response) => {
  const component = mechanicalComponents.find(c => c.component_id === req.params.componentId);
  if (!component) {
    return res.status(404).json({ error: 'Component not found' });
  }
  res.json({ success: true, data: component });
});

router.post('/operation', (req: Request, res: Response) => {
  const result = mechanicalOperationSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: 'Invalid mechanical operation', details: result.error.errors });
  }

  const operation = {
    ...result.data,
    id: `mech-op-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: result.data.timestamp || new Date().toISOString(),
  };

  mechanicalOperations.push(operation);
  if (mechanicalOperations.length > 5000) mechanicalOperations.shift();

  res.json({ success: true, data: operation });
});

router.get('/operations', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 100;
  const data = mechanicalOperations.slice(-limit);
  res.json({ success: true, data, total: mechanicalOperations.length });
});

router.post('/trigger', (req: Request, res: Response) => {
  const { component_id, operation_type } = req.body;
  if (!component_id || !operation_type) {
    return res.status(400).json({ error: 'Missing component_id or operation_type' });
  }

  const component = mechanicalComponents.find(c => c.component_id === component_id);
  if (!component) {
    return res.status(404).json({ error: 'Component not found' });
  }

  // Simulate operation
  const operation: {
    id: string;
    timestamp: string;
    component_id: string;
    operation_type: string;
    status: 'completed' | 'failed' | 'in_progress';
    duration_ms: number;
    error_message: string | null;
    initiated_by: string;
    is_demo: boolean;
  } = {
    id: `mech-op-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    component_id,
    operation_type,
    status: 'in_progress',
    duration_ms: 0,
    error_message: null,
    initiated_by: 'api',
    is_demo: component.is_demo || false,
  };

  mechanicalOperations.push(operation);

  // Simulate completion after delay
  setTimeout(() => {
    operation.status = 'completed';
    operation.duration_ms = 2000 + Math.floor(Math.random() * 3000);
    component.last_operation = new Date().toISOString();
    component.total_cycles += 1;
    component.status = 'idle';
  }, operation.duration_ms);

  res.json({ success: true, data: operation });
});

export { router as mechanicalRoutes };