/**
 * Unified Server Entry Point - Development Mode
 * Runs Next.js dev server + Express backend + Socket.IO on a single port (3000)
 * 
 * Architecture:
 * - Next.js dev server: port 3001 (internal only)
 * - Unified Express gateway + Socket.IO: port 3000 (browser-facing)
 * - AI service: port 8001 (started separately via npm run dev:ai)
 */

const { spawn } = require('child_process');
const express = require('express');
const { Server } = require('socket.io');
const { createServer } = require('http');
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

// Track child processes for graceful shutdown
const childProcesses = [];

// 1. Start Next.js dev server as a child process (ONCE)
function startNextJs() {
    console.log('🚀 Starting Next.js dev server on port ' + nextPort + '...');
    const isWindows = process.platform === 'win32';
    const npmCmd = isWindows ? 'npm.cmd' : 'npm';

    const nextServer = spawn(npmCmd, ['run', 'dev'], {
        cwd: path.join(__dirname, 'frontend'),
        stdio: ['ignore', 'pipe', 'pipe'],
        env: Object.assign({}, process.env, { PORT: String(nextPort), NODE_ENV: 'development' }),
        shell: isWindows, // Use shell on Windows to find npm.cmd
        windowsVerbatimArguments: true,
    });

    nextServer.stdout.on('data', function(data) {
        var msg = data.toString().trim();
        if (msg) console.log('[Next.js] ' + msg);
    });

    nextServer.stderr.on('data', function(data) {
        var msg = data.toString().trim();
        if (msg) console.error('[Next.js ERROR] ' + msg);
    });

    nextServer.on('close', function(code) {
        console.log('Next.js server exited with code ' + code);
    });

    nextServer.on('error', function(err) {
        console.error('Failed to start Next.js:', err.message);
    });

    childProcesses.push(nextServer);
    return nextServer;
}

// Wait for Next.js to be ready by polling its health endpoint
function waitForNextJsReady() {
    return new Promise(function(resolve, reject) {
        var attempts = 0;
        var maxAttempts = 120; // 120 seconds max
        var checkInterval = setInterval(function() {
            attempts++;
            require('http').get('http://localhost:' + nextPort, function(res) {
                // Accept 200, 304, and 307 (Next.js redirects)
                if (res.statusCode === 200 || res.statusCode === 304 || res.statusCode === 307) {
                    clearInterval(checkInterval);
                    console.log('[Next.js] Ready after ' + attempts + ' attempts (status: ' + res.statusCode + ')');
                    resolve();
                } else {
                    // Still starting
                }
            }).on('error', function() {
                // Still starting
            });

            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
                reject(new Error('Next.js failed to start within ' + maxAttempts + ' seconds'));
            }
        }, 1000);
    });
}

// 2. Start unified Express + Socket.IO server (ONCE)
function startUnifiedServer() {
    console.log('🚀 Starting unified Express + Socket.IO server on port ' + port + '...');

    var expressApp = express();

    // Express middleware
    expressApp.use(helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    }));
    expressApp.use(cors({
        origin: 'http://localhost:' + port,
        credentials: true,
    }));
    expressApp.use(morgan('combined'));
    expressApp.use(express.json({ limit: '10mb' }));
    expressApp.use(express.urlencoded({ extended: true }));

    // Health check
    expressApp.get('/api/health', function(req, res) {
        res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Load backend routes (ONCE)
    var backendRoutesLoaded = false;

    function loadBackendRoutes() {
        if (backendRoutesLoaded) return;
        backendRoutesLoaded = true;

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

            console.log('✅ Backend routes loaded');

            // Create HTTP server
            var httpServer = createServer(expressApp);

            // Attach Socket.IO to THE SAME HTTP server
            var io = new Server(httpServer, {
                cors: {
                    origin: 'http://localhost:' + port,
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
            expressApp.use('/', createProxyMiddleware({
                target: 'http://localhost:' + nextPort,
                changeOrigin: true,
                ws: true,
            }));

            // Start the unified HTTP server (Express + Socket.IO + Next.js proxy)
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
            process.exit(1);
        }
    }

    loadBackendRoutes();
}

// Startup sequence
async function main() {
    console.log('========================================');
    console.log('Smart Drainage Dashboard - Unified Server');
    console.log('========================================');

    // 1. Start Next.js dev server (once)
    startNextJs();

    // 2. Wait for Next.js to be ready
    try {
        await waitForNextJsReady();
    } catch (err) {
        console.error('Failed to start Next.js:', err.message);
        process.exit(1);
    }

    // 3. Start unified server (Express + Socket.IO + Next.js proxy)
    startUnifiedServer();
}

// Graceful shutdown
function shutdown(signal) {
    console.log('\n' + signal + ' received, shutting down gracefully...');

    // Kill child processes
    childProcesses.forEach(function(proc) {
        if (proc && !proc.killed) {
            proc.kill('SIGTERM');
        }
    });

    // Give processes time to exit
    setTimeout(function() {
        childProcesses.forEach(function(proc) {
            if (proc && !proc.killed) {
                proc.kill('SIGKILL');
            }
        });
        process.exit(0);
    }, 3000);
}

process.on('SIGTERM', function() { shutdown('SIGTERM'); });
process.on('SIGINT', function() { shutdown('SIGINT'); });

// Handle uncaught errors
process.on('uncaughtException', function(err) {
    console.error('Uncaught exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', function(reason) {
    console.error('Unhandled rejection:', reason);
    process.exit(1);
});

// Run
main().catch(function(err) {
    console.error('Startup failed:', err);
    process.exit(1);
});