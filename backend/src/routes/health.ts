import { Router, Request, Response } from 'express';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.version,
  });
});

router.get('/ready', (req: Request, res: Response) => {
  // Check database connections, external services, etc.
  res.json({ status: 'ready', timestamp: new Date().toISOString() });
});

router.get('/live', (req: Request, res: Response) => {
  res.json({ status: 'alive', timestamp: new Date().toISOString() });
});

export { router as healthRoutes };