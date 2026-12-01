import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { sensorRoutes } from './routes/sensors.js';
import { cameraRoutes } from './routes/camera.js';
import { aiRoutes } from './routes/ai.js';
import { mechanicalRoutes } from './routes/mechanical.js';
import { chamberRoutes } from './routes/chamber.js';
import { alertRoutes } from './routes/alerts.js';
import { historyRoutes } from './routes/history.js';
import { deviceRoutes } from './routes/devices.js';
import { settingsRoutes } from './routes/settings.js';
import { healthRoutes } from './routes/health.js';
import { errorHandler } from './middleware/errorHandler.js';
import { setupSocketHandlers } from './services/socketService.js';
import { demoDataService } from './services/demoDataService.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
/** @type {Server<Socket>} */
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/sensors', sensorRoutes);
app.use('/api/camera', cameraRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/mechanical', mechanicalRoutes);
app.use('/api/chamber', chamberRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/settings', settingsRoutes);

// Error handling
app.use(errorHandler);

// Setup Socket.IO
setupSocketHandlers(io);

// Start demo data simulation
if (process.env.DEMO_MODE !== 'false') {
  demoDataService.start(io);
}

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 Socket.IO server ready`);
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});

export { app, io };