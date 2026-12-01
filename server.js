/**
 * Unified Server Entry Point
 * Runs Next.js frontend + Express backend + Socket.IO + AI proxy on ONE localhost port (3000).
 *
 * Everything is accessible from http://localhost:3000:
 * - Frontend UI:   http://localhost:3000
 * - Backend API:   http://localhost:3000/api/*
 * - WebSocket:     ws://localhost:3000
 * - AI Service:    http://localhost:3000/ai/* (internally managed on 127.0.0.1)
 */

const { spawn, execSync } = require('child_process');
const { createServer } = require('http');
const { parse } = require('url');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { createProxyMiddleware } = require('http-proxy-middleware');

const rootDir = __dirname;
const nextDir = path.join(rootDir, 'frontend');
const next = require(require.resolve('next', { paths: [nextDir] }));

if (process.argv.includes('--prod')) {
    process.env.NODE_ENV = 'production';
}

// Load environment variables (without overriding explicit NODE_ENV)
dotenv.config({ path: path.join(rootDir, 'backend', '.env') });

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);
const aiInternalHost = process.env.AI_INTERNAL_HOST || '127.0.0.1';
const aiInternalPort = parseInt(process.env.AI_INTERNAL_PORT || '8001', 10);
const aiServiceUrl = process.env.AI_SERVICE_URL && !process.env.AI_SERVICE_URL.includes('localhost:8001')
    ? process.env.AI_SERVICE_URL
    : `http://${aiInternalHost}:${aiInternalPort}`;

const childProcesses = [];

// Start the Python AI service internally on loopback (not exposed as a separate user URL)
function startAiService() {
    if (process.env.SKIP_AI_SERVICE === 'true') {
        console.log('ℹ️ SKIP_AI_SERVICE=true, skipping internal AI service startup');
        return null;
    }

    const aiDir = path.join(rootDir, 'ai-service');
    const pythonCmd = process.env.PYTHON_BIN || 'python';
    const args = [
        '-m', 'uvicorn', 'src.main:app',
        '--host', aiInternalHost,
        '--port', String(aiInternalPort),
    ];

    console.log('🤖 Starting internal AI service...');
    const aiProc = spawn(pythonCmd, args, {
        cwd: aiDir,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: Object.assign({}, process.env, {
            BACKEND_URL: `http://127.0.0.1:${port}`,
            YOLO_CONFIG_DIR: path.join(aiDir, '.ultralytics'),
            PYTHONUNBUFFERED: '1',
        }),
    });

    aiProc.stdout.on('data', (data) => {
        const msg = data.toString().trim();
        if (msg) console.log('[AI] ' + msg);
    });

    aiProc.stderr.on('data', (data) => {
        const msg = data.toString().trim();
        if (msg) console.log('[AI] ' + msg);
    });

    aiProc.on('error', (err) => {
        console.warn(`⚠️ Internal AI service failed to start (${err.message}). Dashboard and APIs on http://localhost:${port} will still run.`);
    });

    aiProc.on('close', (code) => {
        if (code !== 0 && code !== null) {
            console.warn(`⚠️ Internal AI service exited with code ${code}`);
        }
    });

    childProcesses.push(aiProc);
    return aiProc;
}

async function main() {
    console.log('========================================');
    console.log('Smart Drainage Dashboard - Unified Server');
    console.log('========================================');

    // 1. Run Next.js from frontend/ as cwd so Tailwind, .env.local, and React resolve cleanly
    process.chdir(nextDir);
    const nextApp = next({ dev, hostname: 'localhost', port, dir: nextDir });
    const nextHandler = nextApp.getRequestHandler();

    console.log(`🌐 Preparing Next.js (${dev ? 'development' : 'production'} mode)...`);
    await nextApp.prepare();
    const nextUpgradeHandler = nextApp.getUpgradeHandler();

    // 2. Start internal AI service in background (proxied at /ai)
    startAiService();

    // 3. Configure Express for API + AI proxy + Next.js
    const expressApp = express();

    expressApp.use(helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    }));
    expressApp.use(cors({
        origin: `http://localhost:${port}`,
        credentials: true,
    }));

    // Logging & body parsing scoped to /api so Next.js request streams stay intact
    expressApp.use('/api', morgan('combined'));
    expressApp.use('/api', express.json({ limit: '10mb' }));
    expressApp.use('/api', express.urlencoded({ extended: true }));

    // Health check
    expressApp.get('/api/health', (req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Load compiled backend routes
    const backendDist = path.join(rootDir, 'backend', 'dist');
    let setupSocketHandlers;
    let demoDataService;

    try {
        const { sensorRoutes } = require(path.join(backendDist, 'routes', 'sensors.js'));
        const { cameraRoutes } = require(path.join(backendDist, 'routes', 'camera.js'));
        const { aiRoutes } = require(path.join(backendDist, 'routes', 'ai.js'));
        const { mechanicalRoutes } = require(path.join(backendDist, 'routes', 'mechanical.js'));
        const { chamberRoutes } = require(path.join(backendDist, 'routes', 'chamber.js'));
        const { alertRoutes } = require(path.join(backendDist, 'routes', 'alerts.js'));
        const { historyRoutes } = require(path.join(backendDist, 'routes', 'history.js'));
        const { deviceRoutes } = require(path.join(backendDist, 'routes', 'devices.js'));
        const { settingsRoutes } = require(path.join(backendDist, 'routes', 'settings.js'));
        const { healthRoutes } = require(path.join(backendDist, 'routes', 'health.js'));
        const { errorHandler } = require(path.join(backendDist, 'middleware', 'errorHandler.js'));
        setupSocketHandlers = require(path.join(backendDist, 'services', 'socketService.js')).setupSocketHandlers;
        demoDataService = require(path.join(backendDist, 'services', 'demoDataService.js')).demoDataService;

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
        expressApp.use('/api', errorHandler);

        console.log('✅ Backend routes loaded');
    } catch (error) {
        console.error('❌ Failed to load backend routes:', error.message);
        console.log('Make sure to run `npm run build:backend` first');
        process.exit(1);
    }

    // Proxy /ai/* to the internal Python AI service (same origin http://localhost:3000/ai/*)
    expressApp.use('/ai', createProxyMiddleware({
        target: aiServiceUrl,
        changeOrigin: true,
        ws: true,
        on: {
            error: (err, req, res) => {
                if (res && typeof res.status === 'function' && !res.headersSent) {
                    res.status(503).json({
                        error: 'AI service unavailable or still starting',
                        detail: err.message,
                    });
                }
            },
        },
    }));

    // All other requests go directly to Next.js on the SAME server & port
    expressApp.all('*', (req, res) => nextHandler(req, res));

    // 4. Create ONE HTTP server and attach Socket.IO + Next.js HMR upgrades
    const httpServer = createServer(expressApp);

    const io = new Server(httpServer, {
        cors: {
            origin: `http://localhost:${port}`,
            methods: ['GET', 'POST'],
            credentials: true,
        },
    });

    setupSocketHandlers(io);

    if (process.env.DEMO_MODE !== 'false') {
        demoDataService.start(io);
    }

    httpServer.on('upgrade', (req, socket, head) => {
        const pathname = req.url ? parse(req.url).pathname : '';
        if (pathname && pathname.startsWith('/_next/')) {
            nextUpgradeHandler(req, socket, head);
        }
        // Socket.IO handles /socket.io/ upgrades via its own listener
    });

    httpServer.listen(port, () => {
        console.log('----------------------------------------');
        console.log(`🚀 Single Unified Server running at: http://localhost:${port}`);
        console.log(`🌐 Dashboard UI:  http://localhost:${port}`);
        console.log(`🔌 Backend API:   http://localhost:${port}/api`);
        console.log(`📡 WebSocket:     ws://localhost:${port}`);
        console.log(`🤖 AI Endpoints:  http://localhost:${port}/ai`);
        console.log('----------------------------------------');
    });
}

function shutdown(signal) {
    console.log(`\n${signal} received, shutting down gracefully...`);

    childProcesses.forEach((proc) => {
        if (!proc || proc.killed || !proc.pid) return;
        try {
            if (process.platform === 'win32') {
                execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: 'ignore' });
            } else {
                proc.kill('SIGTERM');
            }
        } catch {
            // Process already exited
        }
    });

    process.exit(0);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    shutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
    shutdown('UNHANDLED_REJECTION');
});

main().catch((err) => {
    console.error('Startup failed:', err);
    process.exit(1);
});
