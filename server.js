/**
 * Custom Next.js Server with Integrated Backend & Socket.IO
 * Runs everything on a single port (3000)
 */
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: './backend/.env' });

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

// Initialize Next.js app
const nextApp = next({ dev, hostname, port });
const nextHandler = nextApp.getRequestHandler();

// Initialize Express app for backend API
const expressApp = express();
const httpServer = createServer(expressApp);

// Initialize Socket.IO on the same HTTP server
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || `http://localhost:${port}`,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Express middleware
expressApp.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
expressApp.use(cors({
  origin: process.env.FRONTEND_URL || `http://localhost:${port}`,
  credentials: true,
}));
expressApp.use(morgan('combined'));
expressApp.use(express.json({ limit: '10mb' }));
expressApp.use(express.urlencoded({ extended: true }));

// Health check
expressApp.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Import backend routes dynamically (after Next.js is ready)
let backendRoutesLoaded = false;

async function loadBackendRoutes() {
  if (backendRoutesLoaded) return;
  
  try {
    // Dynamic imports for ESM modules
    const { sensorRoutes } = await import('./backend/src/routes/sensors.js');
    const { cameraRoutes } = await import('./backend/src/routes/camera.js');
    const { aiRoutes } = await import('./backend/src/routes/ai.js');
    const { mechanicalRoutes } = await import('./backend/src/routes/mechanical.js');
    const { chamberRoutes } = await import('./backend/src/routes/chamber.js');
    const { alertRoutes } = await import('./backend/src/routes/alerts.js');
    const { historyRoutes } = await import('./backend/src/routes/history.js');
    const { deviceRoutes } = await import('./backend/src/routes/devices.js');
    const { settingsRoutes } = await import('./backend/src/routes/settings.js');
    const { healthRoutes } = await import('./backend/src/routes/health.js');
    const { errorHandler } = await import('./backend/src/middleware/errorHandler.js');
    const { setupSocketHandlers } = await import('./backend/src/services/socketService.js');
    const { demoDataService } = await import('./backend/src/services/demoDataService.js');

    // API Routes
    expressApp.use('/api/sensors', sensorRoutes);
    expressApp.use('/api/camera', cameraRoutes);
    expressApp.use('/api/ai', aiRoutes);
    expressApp.use('/api/mechanical', mechanicalRoutes);
    expressApp.use('/api/chamber', chamberRoutes);
    expressApp.use('/api/alerts', alertRoutes);
    expressApp.use('/api/history', historyRoutes);
    expressApp.use('/api/devices', deviceRoutes);
    expressApp.use('/api/settings', settingsRoutes);
    expressApp.use('/api/health', healthRoutes);

    // Error handling
    expressApp.use(errorHandler);

    // Setup Socket.IO
    setupSocketHandlers(io);

    // Start demo data simulation
    if (process.env.DEMO_MODE !== 'false') {
      demoDataService.start(io);
    }

    backendRoutesLoaded = true;
    console.log('✅ Backend routes loaded');
  } catch (error) {
    console.error('❌ Failed to load backend routes:', error);
  }
}

// Handle all requests
async function handleRequest(req, res) {
  const parsedUrl = parse(req.url, true);
  
  // Load backend routes on first request
  if (!backendRoutesLoaded) {
    await loadBackendRoutes();
  }

  // Let Express handle API routes first
  if (parsedUrl.pathname?.startsWith('/api/')) {
    return expressApp(req, res);
  }

  // Otherwise let Next.js handle it
  return nextHandler(req, res, parsedUrl);
}

// Start server
nextApp.prepare().then(() => {
  httpServer.on('request', handleRequest);
  
  httpServer.listen(port, hostname, () => {
    console.log(`🚀 Unified server running on http://${hostname}:${port}`);
    console.log(`📡 Socket.IO integrated`);
    console.log(`🌐 Frontend: http://localhost:${port}`);
    console.log(`🔌 API: http://localhost:${port}/api`);
    console.log(`🤖 AI Proxy: http://localhost:${port}/ai`);
  });
}).catch((err) => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  httpServer.close(() => {
    process.exit(0);
  });
});