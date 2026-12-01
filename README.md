# Smart Drainage Monitoring & Intelligent Waste Management Dashboard

A professional, real-time web dashboard for monitoring smart drainage systems with IoT sensors, camera feeds, AI-based waste detection, and mechanical control systems.

## 🏗️ System Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   ESP32 MCU     │     │  Camera Module  │     │  AI Server      │
│  (Sensors/Actu) │     │  (Video Stream) │     │  (YOLO Model)   │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         ▼                       ▼                       ▼
    ┌─────────────────────────────────────────────────────────────┐
    │                    Backend API (Node.js)                    │
    │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────┐  │
    │  │ Sensors │ │ Camera  │ │ AI/ML   │ │ Mechanical/Ctrl │  │
    │  └─────────┘ └─────────┘ └─────────┘ └─────────────────┘  │
    │  ┌─────────────────────────────────────────────────────┐   │
    │  │           PostgreSQL (TimescaleDB)                  │   │
    │  └─────────────────────────────────────────────────────┘   │
    └──────────────────────────────┬────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
            ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
            │  WebSocket  │ │   REST API  │ │  Supabase   │
            │  (Real-time)│ │  (Queries)  │ │  (Realtime) │
            └─────────────┘ └─────────────┘ └─────────────┘
                    │              │              │
                    ▼              ▼              ▼
            ┌─────────────────────────────────────────────┐
            │         Frontend Dashboard (Next.js)        │
            │  ┌─────────┐ ┌─────────┐ ┌────────────────┐ │
            │  │Overview │ │ Sensors │ │ Camera & AI    │ │
            │  └─────────┘ └─────────┘ └────────────────┘ │
            │  ┌─────────┐ ┌─────────┐ ┌────────────────┐ │
            │  │ Waste   │ │ Filters │ │ Mechanical     │ │
            │  │ Accum.  │ │         │ │ Systems        │ │
            │  └─────────┘ └─────────┘ └────────────────┘ │
            │  ┌─────────┐ ┌─────────┐ ┌────────────────┐ │
            │  │ Chamber │ │ Alerts  │ │ History/Analytics│
            │  └─────────┘ └─────────┘ └────────────────┘ │
            └─────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL 15+ (or use Docker)
- Docker & Docker Compose (recommended)

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd smart-drainage-dashboard

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Start all services
docker-compose up -d

# Access the dashboard
open http://localhost:3000
```

### Manual Development Setup

#### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your database URL
npm install
npx prisma generate
npx prisma db push
npm run dev
```

#### Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

#### AI Service
```bash
cd ai-service
pip install -r requirements.txt
# Download or train your YOLO model
# Place model at ./models/yolov8n-drainage-v1.2.pt
python -m uvicorn src.main:app --reload --port 8001
```

## 📁 Project Structure

```
smart-drainage-dashboard/
├── frontend/                 # Next.js 14 Dashboard
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   │   └── (dashboard)/ # Dashboard route group
│   │   ├── components/      # React components
│   │   │   ├── ui/         # Base UI components
│   │   │   ├── layout/     # Sidebar, TopNav, Layout
│   │   │   ├── sensors/    # Sensor monitoring components
│   │   │   ├── camera/     # Camera & AI components
│   │   │   ├── charts/     # Chart components
│   │   │   ├── alerts/     # Alert components
│   │   │   ├── mechanical/ # Mechanical components
│   │   │   └── dashboard/  # Page-specific components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities & demo data
│   │   └── types/          # TypeScript types
│   └── package.json
│
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── routes/         # API route handlers
│   │   ├── services/       # Business logic & Socket.IO
│   │   ├── middleware/     # Error handling, auth
│   │   └── index.ts        # Entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
│
├── ai-service/             # Python FastAPI AI Service
│   ├── src/
│   │   └── main.py         # YOLO inference endpoint
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml      # Multi-service orchestration
└── README.md
```

## 🎯 Features

### Dashboard Pages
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
- ✅ Real-time WebSocket updates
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

#### Backend (`.env`)
```env
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
DATABASE_URL=postgresql://user:pass@localhost:5432/db
DEMO_MODE=true
JWT_SECRET=your-secret
```

#### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
NEXT_PUBLIC_AI_URL=http://localhost:8001
NEXT_PUBLIC_DEMO_MODE=true
```

### Thresholds (Configurable in Settings)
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

## 📊 API Endpoints

### Sensors
- `POST /api/sensors/ultrasonic` - Submit ultrasonic reading
- `GET /api/sensors/ultrasonic` - Get historical readings
- `POST /api/sensors/flow` - Submit flow reading
- `POST /api/sensors/esp32` - Submit ESP32 status

### Camera & AI
- `POST /api/camera/frame` - Submit camera frame
- `POST /api/ai/detection` - Submit AI detection results
- `POST /api/ai/overloading` - Submit overloading event

### Mechanical
- `POST /api/mechanical/component` - Update component status
- `POST /api/mechanical/operation` - Log mechanical operation
- `POST /api/mechanical/trigger` - Trigger mechanical operation

### Alerts
- `POST /api/alerts` - Create alert
- `GET /api/alerts` - List alerts with filters
- `PATCH /api/alerts/:id/acknowledge` - Acknowledge alert
- `PATCH /api/alerts/:id/resolve` - Resolve alert

### History
- `GET /api/history/flow` - Flow rate history
- `GET /api/history/ultrasonic` - Ultrasonic history
- `GET /api/history/export/flow` - Export flow data as CSV

## 🚢 Deployment

### Production Build
```bash
# Frontend
cd frontend && npm run build && npm start

# Backend
cd backend && npm run build && npm start

# AI Service
cd ai-service && python -m uvicorn src.main:app --host 0.0.0.0 --port 8001
```

### Docker Production
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Kubernetes
Helm charts available in `/deploy/kubernetes`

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
# Frontend
cd frontend && npm run test

# Backend
cd backend && npm run test

# AI Service
cd ai-service && pytest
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

---

**Built for Smart City Infrastructure Monitoring** 🏙️🌊