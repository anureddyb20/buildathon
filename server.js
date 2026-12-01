/**
 * Custom Next.js Server with Integrated Backend & Socket.IO
 * Runs everything on a single port (3000)
 * 
 * NOTE: Run `npm run build:backend` first to compile TypeScript to backend/dist/
 * Run `cd frontend && npm run build` to build Next.js in standalone mode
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
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

// Initialize Next.js app in standalone mode
const nextApp = next({ 
  dev: false, 
  hostname, 
  port, 
  dir: path.join(__dirname, 'frontend'),
  // Use standalone build output
  conf: {
    distDir: path.join(__dirname, 'frontend', '.next'),
  }
});
const nextHandler = nextApp.getRequestHandler();

// Initialize Express app for backend API
const expressApp = express();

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

// Load backend routes from compiled output
let backendRoutesLoaded = false;

async function loadBackendRoutes() {
  if (backendRoutesLoaded) return;
  
  try {
    // Import compiled backend routes (from backend/dist/)
    const backendDist = path.join(__dirname, 'backend', 'dist');
    
    const { sensorRoutes } = await import(path.join(backendDist, 'routes', 'sensors.js'));
    const { cameraRoutes } = await import(path.join(backendDist, 'routes', 'camera.js'));
    const { aiRoutes } = await import(path.join(backendDist, 'routes', 'ai.js'));
    const { mechanicalRoutes } = await import(path.join(backendDist, 'routes', 'mechanical.js'));
    const { chamberRoutes } = await import(path.join(backendDist, 'routes', 'chamber.js'));
    const { alertRoutes } = await import(path.join(backendDist, 'routes', 'alerts.js'));
    const { historyRoutes } = await import(path.join(backendDist, 'routes', 'history.js'));
    const { deviceRoutes } = await import(path.join(backendDist, 'routes', 'devices.js'));
    const { settingsRoutes } = await import(path.join(backendDist, 'routes', 'settings.js'));
    const { healthRoutes } = await import(path.join(backendDist, 'routes', 'health.js'));
    const { errorHandler } = await import(path.join(backendDist, 'middleware', 'errorHandler.js'));
    const { setupSocketHandlers } = await import(path.join(backendDist, 'services', 'socketService.js'));
    const { demoDataService } = await import(path.join(backendDist, 'services', 'demoDataService.js'));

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
    const httpServer = createServer(expressApp);
    const io = new Server(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || `http://localhost:${port}`,
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    setupSocketHandlers(io);

    // Start demo data simulation
    if (process.env.DEMO_MODE !== 'false') {
      demoDataService.start(io);
    }

    backendRoutesLoaded = true;
    console.log('✅ Backend routes loaded');
  } catch (error) {
    console.error('❌ Failed to load backend routes:', error.message);
    console.log('💡 Make sure to run `npm run build:backend` first');
    // Don't throw - allow Next.js to start for frontend-only development
  }
}

// Handle all requests - Express handles API, Next.js handles everything else
async function handleRequest(req, res) {
  const parsedUrl = parse(req.url, true);
  
  console.log(`[Server] Request: ${req.method} ${req.url}`);
  
  // Load backend routes on first request
  if (!backendRoutesLoaded) {
    await loadBackendRoutes();
  }

  // Let Express handle API routes first
  if (parsedUrl.pathname?.startsWith('/api/')) {
    console.log(`[Server] Routing to Express API: ${parsedUrl.pathname}`);
    return expressApp(req, res);
  }

  // Otherwise let Next.js handle it
  console.log(`[Server] Routing to Next.js: ${parsedUrl.pathname}`);
  return nextHandler(req, res, parsedUrl);
}

// Start server
nextApp.prepare().then(() => {
  const httpServer = createServer(handleRequest);
  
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
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});