import { Router, Request, Response } from 'express';

const router = Router();

// Mock historical data endpoints - in production, these would query the database
router.get('/flow', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 1000;
  const hours = parseInt(req.query.hours as string) || 24;
  const interval = parseInt(req.query.interval as string) || 300; // seconds

  const data = generateMockFlowHistory(hours, interval).slice(-limit);
  res.json({ success: true, data, total: data.length });
});

router.get('/ultrasonic', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 1000;
  const hours = parseInt(req.query.hours as string) || 24;
  const interval = parseInt(req.query.interval as string) || 300;

  const data = generateMockUltrasonicHistory(hours, interval).slice(-limit);
  res.json({ success: true, data, total: data.length });
});

router.get('/ai-detections', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 500;
  const data = generateMockAIDetectionHistory(limit);
  res.json({ success: true, data, total: data.length });
});

router.get('/overloading-incidents', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 200;
  const data = generateMockOverloadingIncidents(limit);
  res.json({ success: true, data, total: data.length });
});

router.get('/mechanical', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 500;
  const data = generateMockMechanicalHistory(limit);
  res.json({ success: true, data, total: data.length });
});

router.get('/chamber', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 500;
  const data = generateMockChamberHistory(limit);
  res.json({ success: true, data, total: data.length });
});

// Export endpoints
router.get('/export/flow', (req: Request, res: Response) => {
  const hours = parseInt(req.query.hours as string) || 24;
  const data = generateMockFlowHistory(hours, 300);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="flow_history.csv"');
  res.send(convertToCSV(data, ['timestamp', 'flow_rate_lpm', 'total_volume_l']));
});

router.get('/export/ultrasonic', (req: Request, res: Response) => {
  const hours = parseInt(req.query.hours as string) || 24;
  const data = generateMockUltrasonicHistory(hours, 300);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="ultrasonic_history.csv"');
  res.send(convertToCSV(data, ['timestamp', 'distance_cm', 'fill_percentage']));
});

function generateMockFlowHistory(hours: number, intervalSeconds: number) {
  const data: any[] = [];
  const now = new Date();
  const points = Math.floor((hours * 3600) / intervalSeconds);
  let totalVolume = 0;

  for (let i = points; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * intervalSeconds * 1000);
    const hour = timestamp.getHours();
    const isPeakHours = (hour >= 6 && hour <= 9) || (hour >= 17 && hour <= 21);
    const baseFlow = isPeakHours ? 15 + Math.random() * 10 : 3 + Math.random() * 5;
    const flowRate = Math.max(0, baseFlow + (Math.random() - 0.5) * 3);
    totalVolume += flowRate * (intervalSeconds / 3600);

    data.push({
      timestamp: timestamp.toISOString(),
      flow_rate_lpm: Number(flowRate.toFixed(2)),
      total_volume_l: Number(totalVolume.toFixed(3)),
    });
  }
  return data;
}

function generateMockUltrasonicHistory(hours: number, intervalSeconds: number) {
  const data: any[] = [];
  const now = new Date();
  const points = Math.floor((hours * 3600) / intervalSeconds);

  for (let i = points; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * intervalSeconds * 1000);
    const timeFactor = (timestamp.getTime() / 10000000) % 1;
    const baseDistance = 45 + Math.sin(timeFactor * Math.PI * 2) * 20;
    const noise = (Math.random() - 0.5) * 2;
    const distance = Math.max(5, Math.min(55, baseDistance + noise));
    const fillPercentage = Math.max(0, Math.min(100, ((55 - distance) / 50) * 100));

    data.push({
      timestamp: timestamp.toISOString(),
      distance_cm: Number(distance.toFixed(1)),
      fill_percentage: Number(fillPercentage.toFixed(1)),
    });
  }
  return data;
}

function generateMockAIDetectionHistory(limit: number) {
  const data: any[] = [];
  const now = new Date();
  const levels = ['normal', 'moderate', 'high', 'overloading'];

  for (let i = limit - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 1800000); // 30-min intervals
    const level = levels[Math.floor(Math.random() * levels.length)];
    const detectionCount = level === 'normal' ? Math.floor(Math.random() * 2) :
                          level === 'moderate' ? 1 + Math.floor(Math.random() * 3) :
                          level === 'high' ? 3 + Math.floor(Math.random() * 4) :
                          5 + Math.floor(Math.random() * 5);

    const categories = ['plastic_bottle', 'plastic_bag', 'paper', 'leaves', 'solid_debris', 'organic_waste', 'metal_can', 'styrofoam'];
    const detectedCategories = Array.from({ length: detectionCount }, () =>
      categories[Math.floor(Math.random() * categories.length)]
    );

    data.push({
      id: `ai-hist-${i}`,
      timestamp: timestamp.toISOString(),
      accumulation_level: level,
      detection_count: detectionCount,
      categories: detectedCategories,
      max_confidence: 0.6 + Math.random() * 0.35,
    });
  }
  return data;
}

function generateMockOverloadingIncidents(limit: number) {
  const data: any[] = [];
  const now = new Date();
  const triggers = ['ai_only', 'flow_only', 'combined'];

  for (let i = limit - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 86400000 * 3);
    const duration = 300 + Math.floor(Math.random() * 3600);
    const maxLevel = ['high', 'overloading'][Math.floor(Math.random() * 2)] as 'high' | 'overloading';

    data.push({
      id: `overload-inc-${i}`,
      timestamp: timestamp.toISOString(),
      duration_seconds: duration,
      max_accumulation_level: maxLevel,
      min_flow_rate: Math.random() * 5,
      trigger_type: triggers[Math.floor(Math.random() * triggers.length)],
      resolved: Math.random() > 0.2,
    });
  }
  return data;
}

function generateMockMechanicalHistory(limit: number) {
  const data: any[] = [];
  const now = new Date();
  const components = ['servo_mg996r_1', 'servo_sg90_1', 'rake_pusher_1', 'bypass_1'];
  const types = ['auto_cycle', 'manual_trigger', 'maintenance', 'emergency'];

  for (let i = limit - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 1800000);
    data.push({
      id: `mech-hist-${i}`,
      timestamp: timestamp.toISOString(),
      component_id: components[Math.floor(Math.random() * components.length)],
      operation_type: types[Math.floor(Math.random() * types.length)],
      status: Math.random() > 0.05 ? 'completed' : 'failed',
      duration_ms: 1500 + Math.floor(Math.random() * 3000),
    });
  }
  return data;
}

function generateMockChamberHistory(limit: number) {
  const data: any[] = [];
  const now = new Date();
  const actions = ['filled', 'emptied', 'cleaned', 'threshold_reached'];

  for (let i = limit - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 3600000);
    const fillPercentage = Math.random() * 100;
    const action = fillPercentage > 80 ? 'threshold_reached' :
                   fillPercentage < 10 ? 'emptied' :
                   fillPercentage < 20 ? 'cleaned' : 'filled';

    data.push({
      id: `chamber-hist-${i}`,
      timestamp: timestamp.toISOString(),
      fill_percentage: Number(fillPercentage.toFixed(1)),
      action,
      volume_liters: Number((fillPercentage / 100 * 25).toFixed(2)),
    });
  }
  return data;
}

function convertToCSV(data: any[], columns: string[]): string {
  if (data.length === 0) return '';
  const header = columns.join(',');
  const rows = data.map(row => columns.map(col => {
    const value = row[col];
    return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
  }).join(','));
  return [header, ...rows].join('\n');
}

export { router as historyRoutes };