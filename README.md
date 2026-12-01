# Smart Drainage Monitoring & Intelligent Waste Management Dashboard

A professional, real-time web dashboard for monitoring smart drainage systems with IoT sensors, camera feeds, AI-based waste detection, and mechanical control systems.

## 🏗️ Unified Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                      http://localhost:3000                          │
│                    (Single Entry Point)                             │
└─────────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Next.js 14     │ │  Express +      │ │  AI Service     │
│  Frontend       │ │  Socket.IO      │ │  (FastAPI)      │
│  (React/TS)     │ │  (Backend API)  │ │  (YOLOv8)       │
│                 │ │                 │ │                 │
│  Pages, UI,     │ │  REST API,      │ │  Waste Detection│
│  Charts         │ │  WebSocket,     │ │  Accumulation   │
│                 │ │  Demo Data      │ │  Overloading    │
└─────────────────┘ └─────────────────┘ └─────────────────┘
          │                   │                   │
          └───────────────────┼───────────────────┘
                              ▼
                    ┌─────────────────┐
                    │  PostgreSQL     │
                    │  (TimescaleDB)  │
                    └─────────────────┘
```

**Everything is served from ONE localhost port (`3000`):**
- Frontend → `http://localhost:3000`
- Backend API → `http://localhost:3000/api/*`
- AI Service → `http://localhost:3000/ai/*` (internally managed & proxied by `server.js`)
- WebSocket → `ws://localhost:3000` (same origin)

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL 15+ (or use Docker)
- Docker & Docker Compose (recommended)

### Option 1: Docker Compose (Recommended - Single Command)

```bash
# Clone the repository
git clone <repository-url>
cd smart-drainage-dashboard

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp ai-service/.env.example ai-service/.env

# Start all services with one command
docker-compose up -d

# View logs
docker-compose logs -f

# Access the dashboard
open http://localhost:3000
```

### Option 2: Local Development (Single Command)

```bash
# Clone the repository
git clone <repository-url>
cd smart-drainage-dashboard

# Install all dependencies (run once)
npm run install:all

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
cp ai-service/.env.example ai-service/.env

# Start everything with ONE command
npm run dev

# Access the dashboard
open http://localhost:3000
```

**That's it!** All three services start automatically:
- ✅ Unified server (Next.js + Express + Socket.IO) on port 3000
- ✅ AI Service (FastAPI + YOLO) on port 8001
- ✅ PostgreSQL database (if using Docker)

## 📁 Project Structure

```
smart-drainage-dashboard/
├── server.js                 # Unified Entry Point (Next.js + Express + Socket.IO)
├── package.json              # Root package.json - coordinates all services
├── docker-compose.yml        # Multi-service orchestration
├── Dockerfile.unified        # Unified Docker image
│
├── frontend/                 # Next.js 14 Dashboard
│   ├── src/
│   │   ├── app/              # App Router pages (12 dashboard pages)
│   │   │   └── (dashboard)/  # Dashboard route group
│   │   ├── components/       # 40+ reusable components
│   │   ├── context/          # React Context (Socket, Data)
│   │   ├── lib/              # Demo data & utilities
│   │   └── types/            # TypeScript definitions
│   ├── .env.example
│   └── package.json
│
├── backend/                  # Express + Socket.IO (runs inside unified server)
│   ├── src/
│   │   ├── routes/           # 10 API route modules
│   │   ├── services/         # Socket.IO & demo simulation
│   │   └── middleware/       # Error handling
│   ├── prisma/
│   │   └── schema.prisma     # Complete DB schema (15 models)
│   ├── .env.example
│   └── package.json
│
├── ai-service/               # Python FastAPI AI Service (separate process)
│   ├── src/
│   │   └── main.py           # YOLO inference + backend sync
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
└── docs/
    ├── api.md                # Complete REST & WebSocket API reference
    └── hardware-integration.md # Hardware wiring & firmware guide
```

## 🎯 Features

### Dashboard Pages (12)
1. **Overview** - System health, key metrics, real-time charts
2. **Live Sensor Monitoring** - Ultrasonic & Flow sensor readings with historical charts
3. **Live Camera & AI Detection** - Video feed with bounding boxes, waste classification
4. **Waste Accumulation Monitoring** - Intelligent overloading detection combining AI + flow data
5. **Water Flow Monitoring** - Detailed flow analysis and trends
6. **Filter Monitoring** - Primary/Secondary filter status and maintenance scheduling
7. **Mechanical System Monitoring** - Servo status, manual control with safety confirmations
8. **Waste Collection Chamber** - Visual fill level, emptying confirmation
9. **Alerts & Notifications** - Centralized alert management with filtering
10. **History & Analytics** - Interactive charts, CSV export
11. **Device Management** - Device registry and status monitoring
12. **Settings** - System configuration with tabbed interface

### Hardware Integration
- **ESP32 Controller** - Reads ultrasonic/flow sensors, controls servos
- **Ultrasonic Sensor (HC-SR04)** - Chamber fill level measurement
- **Flow Sensor (YF-S201)** - Water flow rate monitoring
- **Camera Module** - Drainage channel video feed
- **AI Server** - YOLOv8 waste detection (plastic, leaves, paper, debris, etc.)
- **MG996R Servo** - Main rake mechanism
- **SG90 Servo** - Bypass valve control

### Key Capabilities
- ✅ Real-time WebSocket updates (same origin)
- ✅ Demo mode with simulated data
- ✅ AI waste detection with bounding boxes
- ✅ Intelligent overloading detection (AI + flow correlation)
- ✅ Mechanical control with safety confirmations
- ✅ Comprehensive alert management
- ✅ Historical data with interactive charts
- ✅ CSV export functionality
- ✅ Responsive design (desktop/tablet/mobile)
- ✅ Dark industrial theme
- ✅ TypeScript throughout

## 🔧 Configuration

### Environment Variables

#### Root (.env) - Optional
```env
# Override default ports if needed
PORT=3000
AI_SERVICE_PORT=8001
```

#### Frontend (frontend/.env.local)
```env
# Unified server runs on port 3000 - all API calls go through this origin
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_AI_URL=/ai
NEXT_PUBLIC_SOCKET_URL=
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_ENABLE_CAMERA=true
NEXT_PUBLIC_ENABLE_AI=true
NEXT_PUBLIC_ENABLE_MECHANICAL=true
```

#### Backend (backend/.env) - Used by unified server
```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/smart_drainage?schema=public
DEMO_MODE=true
JWT_SECRET=your-super-secret-jwt-key-change-in-production
AI_SERVICE_URL=http://localhost:8001
```

#### AI Service (ai-service/.env)
```env
MODEL_PATH=/models/yolov8n-drainage-v1.2.pt
BACKEND_URL=http://localhost:3000
CONFIDENCE_THRESHOLD=0.5
DETECTION_INTERVAL=5
```

### Thresholds (Configurable in Settings UI)
- Chamber Nearly Full: 75%
- Chamber Full: 90%
- Low Flow Threshold: 2 L/min
- Zero Flow Threshold: 0.1 L/min
- AI Accumulation Moderate: 0.5 confidence
- AI Accumulation High: 0.7 confidence
- AI Overloading: 0.85 confidence
- Flow Change Alert: 30% drop
- Persistence Check: 3 consecutive readings

## 🤖 AI Model Training

The system expects a YOLOv8 model trained on drainage waste categories:

```python
# Training script example
from ultralytics import YOLO

model = YOLO('yolov8n.pt')  # Start from pretrained
results = model.train(
    data='drainage_dataset.yaml',
    epochs=100,
    imgsz=640,
    batch=16,
    name='yolov8n-drainage'
)

# Export for deployment
model.export(format='onnx')  # or 'torchscript'
```

### Expected Classes
1. `plastic_bottle`
2. `plastic_bag`
3. `paper`
4. `leaves`
5. `solid_debris`
6. `organic_waste`
7. `metal_can`
8. `styrofoam`

Place trained model at `./models/yolov8n-drainage-v1.2.pt`

## 📊 API Endpoints

All API calls go through the unified server at `http://localhost:3000`:

### Sensors
- `POST /api/sensors/ultrasonic` - Submit ultrasonic reading
- `GET /api/sensors/ultrasonic` - Get historical readings
- `POST /api/sensors/flow` - Submit flow reading
- `POST /api/sensors/esp32` - Submit ESP32 status

### Camera & AI
- `POST /api/camera/frame` - Submit camera frame
- `POST /api/ai/detection` - Submit AI detection results (proxied to AI service)
- `POST /api/ai/overloading` - Submit overloading event

### Mechanical
- `POST /api/mechanical/component` - Update component status
- `POST /api/mechanical/trigger` - Trigger mechanical operation

### Alerts
- `POST /api/alerts` - Create alert
- `GET /api/alerts` - List alerts with filters
- `PATCH /api/alerts/:id/acknowledge` - Acknowledge alert
- `PATCH /api/alerts/:id/resolve` - Resolve alert

### History & Export
- `GET /api/history/flow` - Flow rate history
- `GET /api/history/export/flow` - Export flow data as CSV

### WebSocket Events
All real-time events on `ws://localhost:3000`:
- `sensor:ultrasonic`, `sensor:flow`, `esp32:status`
- `camera:frame`, `camera:status`
- `ai:detection`, `ai:status`
- `waste:accumulation`, `overloading:detected`
- `mechanical:status`, `mechanical:operation`
- `chamber:status`, `alert:new`, `alert:updated`
- `system:health`, `settings:updated`

## 🚢 Deployment

### Production Build
```bash
# Build unified Docker image
docker build -f Dockerfile.unified -t smart-drainage .

# Run with docker-compose
docker-compose -f docker-compose.yml up -d
```

### Kubernetes
Helm charts available in `/deploy/kubernetes` (when created)

### Environment-Specific Configs
- Development: `docker-compose.yml`
- Production: `docker-compose.prod.yml` (when created)

## 🔒 Security Considerations

- All API endpoints should be protected with authentication in production
- Use HTTPS in production (configure reverse proxy with SSL)
- Rotate JWT secrets regularly
- Validate all sensor data server-side
- Implement rate limiting
- Secure WebSocket connections with authentication tokens
- Restrict mechanical control to authorized users only

## 🧪 Testing

```bash
# Frontend tests
cd frontend && npm run test

# Backend tests
cd backend && npm run test

# AI Service tests
cd ai-service && pytest

# Full integration test
npm run test:integration
```

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues and questions:
- Open a GitHub issue
- Check the documentation in `/docs`
- Review the API specification in `/docs/api.md`
- Hardware integration guide in `/docs/hardware-integration.md`

---

**Built for Smart City Infrastructure Monitoring** 🏙️🌊

**Unified Entry Point**: `http://localhost:3000` - Everything works through this single URL!