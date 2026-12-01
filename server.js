/**
 * Unified Server Entry Point - Development Mode
 * Runs Next.js dev server + Express backend + Socket.IO on a single port (3000)
 */

const { spawn } = require('child_process');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

const port = parseInt(process.env.PORT || '3000', 10);
const nextPort = parseInt(process.env.NEXT_PORT || '3001', 10);

// Determine the correct npm command for the platform
const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// 1. Start Next.js dev server as a child process
console.log('🚀 Starting Next.js dev server...');
const nextServer = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: ['ignore', 'pipe', 'pipe'],
  env: {
    ...process.env,
    PORT: String(nextPort),
    NODE_ENV: 'development',
  },
  shell: true, // Use shell to find npm in PATH
});

nextServer.stdout.on('data', function(data) {
  console.log('[Next.js] ' + data.toString().trim());
});

nextServer.stderr.on('data', function(data) {
  console.error('[Next.js ERROR] ' + data.toString().trim());
});

nextServer.on('close', function(code) {
  console.log('Next.js server exited with code ' + code);
});

// Give Next.js time to start
setTimeout(startUnifiedServer, 60000);

function startUnifiedServer() {
  // 2. Express backend for API routes
  var expressApp = require('express')();
  
  // Express middleware
  expressApp.use(require('helmet')({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));
  expressApp.use(require('cors')({
    origin: 'http://localhost:3000',
    credentials: true,
  }));
  expressApp.use(require('morgan')('combined'));
  expressApp.use(require('express').json({ limit: '10mb' }));
  expressApp.use(require('express').urlencoded({ extended: true }));

  expressApp.get('/api/health', function(req, res) {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Load backend routes
  var backendRoutesLoaded = false;

  function loadBackendRoutes() {
    try {
      var backendDist = path.join(__dirname, 'backend', 'dist');
      
      var sensorRoutes = require(backendDist + '/routes/sensors.js').sensorRoutes;
      var cameraRoutes = require(backendDist + '/routes/camera.js').cameraRoutes;
      var aiRoutes = require(backendDist + '/routes/ai.js').aiRoutes;
      var mechanicalRoutes = require(backendDist + '/routes/mechanical.js').mechanicalRoutes;
      var chamberRoutes = require(backendDist + '/routes/chamber.js').chamberRoutes;
      var alertRoutes = require(backendDist + '/routes/alerts.js').alertRoutes;
      var historyRoutes = require(backendDist + '/routes/history.js').historyRoutes;
      var deviceRoutes = require(backendDist + '/routes/devices.js').deviceRoutes;
      var settingsRoutes = require(backendDist + '/routes/settings.js').settingsRoutes;
      var healthRoutes = require(backendDist + '/routes/health.js').healthRoutes;
      var errorHandler = require(backendDist + '/middleware/errorHandler.js').errorHandler;
      var setupSocketHandlers = require(path.join(__dirname, 'backend', 'dist', 'services', 'socketService.js')).setupSocketHandlers;
      var demoDataService = require(backendDist + '/services/demoDataService.js').demoDataService;

      // API Routes
      expressApp.use('/api/sensors', require(backendDist + '/routes/sensors.js').sensorRoutes);
      expressApp.use('/api/camera', require(backendDist + '/routes/camera.js').cameraRoutes);
      expressApp.use('/api/ai', require(backendDist + '/routes/ai.js').aiRoutes);
      expressApp.use('/api/mechanical', require(backendDist + '/routes/mechanical.js').mechanicalRoutes);
      expressApp.use('/api/chamber', require(backendDist + '/routes/chamber.js').chamberRoutes);
      expressApp.use('/api/alerts', require(backendDist + '/routes/alerts.js').alertRoutes);
      expressApp.use('/api/history', require(backendDist + '/routes/history.js').historyRoutes);
      expressApp.use('/api/devices', require(backendDist + '/routes/devices.js').deviceRoutes);
      expressApp.use('/api/settings', require(backendDist + '/routes/settings.js').settingsRoutes);
      expressApp.use('/api/health', require(backendDist + '/routes/health.js').healthRoutes);

      // Error handling
      var errorHandler = require(backendDist + '/middleware/errorHandler.js').errorHandler;
      expressApp.use(errorHandler);

      // Setup Socket.IO
      var httpServer = require('http').createServer(expressApp);
      var io = new Server(httpServer, {
        cors: {
          origin: 'http://localhost:3000',
          methods: ['GET', 'POST'],
          credentials: true,
        },
      });

      var setupSocketHandlers = require(path.join(__dirname, 'backend', 'dist', 'services', 'socketService.js')).setupSocketHandlers;
      setupSocketHandlers(io);

      var demoDataService = require(path.join(__dirname, 'backend', 'dist', 'services', 'demoDataService.js')).demoDataService;

      if (process.env.DEMO_MODE !== 'false') {
        demoDataService.start(io);
      }

      // Proxy non-API requests to Next.js dev server
      expressApp.use('/', require('http-proxy-middleware').createProxyMiddleware({
        target: 'http://localhost:' + nextPort,
        changeOrigin: true,
        ws: true,
      }));

      // Start the unified HTTP server
      var httpServer = require('http').createServer(expressApp);
      httpServer.listen(port, '0.0.0.0', function() {
        console.log('🚀 Unified server running on http://0.0.0.0:' + port);
        console.log('📡 Socket.IO integrated');
        console.log('🌐 Frontend (via Next.js dev): http://localhost:' + port);
        console.log('🔌 API: http://localhost:' + port + '/api');
        console.log('🤖 AI Proxy: http://localhost:' + port + '/ai');
      });
       
    } catch (error) {
      console.error('Failed to load backend routes:', error.message);
      console.log('Make sure to run `npm run build:backend` first');
    }
  }

  loadBackendRoutes();
}

// Start Next.js dev server
setTimeout(function() {
  console.log('🚀 Starting Next.js dev server...');
  var nextServer = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: ['ignore', 'pipe', 'pipe'],
    env: Object.assign({}, process.env, { PORT: '3001', NODE_ENV: 'development' }),
    shell: true,
  });

  nextServer.stdout.on('data', function(data) {
    console.log('[Next.js] ' + data.toString().trim());
  });

  nextServer.stderr.on('data', function(data) {
    console.error('[Next.js ERROR] ' + data.toString().trim());
  });

  nextServer.on('close', function(code) {
    console.log('Next.js server exited with code ' + code);
  });

  // Give Next.js time to start
  setTimeout(startUnifiedServer, 10000);
}, 2000);

// Graceful shutdown
process.on('SIGTERM', function() {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', function() {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});