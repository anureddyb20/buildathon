"""
AI Inference Service for Smart Drainage Monitoring System
Provides waste detection using YOLO-based computer vision model
"""

import os
import cv2
import numpy as np
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn
import requests
from ultralytics import YOLO

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configuration
MODEL_PATH = os.getenv("MODEL_PATH", "/models/yolov8n-drainage-v1.2.pt")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:3001")
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.5"))
DETECTION_INTERVAL = int(os.getenv("DETECTION_INTERVAL", "5"))  # seconds

# Waste categories (must match training data)
WASTE_CATEGORIES = [
    "plastic_bottle",
    "plastic_bag", 
    "paper",
    "leaves",
    "solid_debris",
    "organic_waste",
    "metal_can",
    "styrofoam"
]

# Accumulation level thresholds
ACCUMULATION_THRESHOLDS = {
    "normal": 0.3,
    "moderate": 0.5,
    "high": 0.7,
    "overloading": 0.85
}

app = FastAPI(
    title="Smart Drainage AI Service",
    description="Waste detection and accumulation analysis for drainage monitoring",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model instance
model: Optional[YOLO] = None

# Pydantic models
class BoundingBox(BaseModel):
    x: float = Field(..., ge=0, le=1, description="Normalized x coordinate (0-1)")
    y: float = Field(..., ge=0, le=1, description="Normalized y coordinate (0-1)")
    width: float = Field(..., ge=0, le=1, description="Normalized width (0-1)")
    height: float = Field(..., ge=0, le=1, description="Normalized height (0-1)")

class Detection(BaseModel):
    class_id: int
    class_name: str
    confidence: float = Field(..., ge=0, le=1)
    bbox: BoundingBox

class DetectionResponse(BaseModel):
    frame_id: str
    timestamp: str
    detections: List[Detection]
    accumulation_level: str
    confidence: float
    processing_time_ms: float
    model_version: str

class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_version: str
    classes: List[str]
    uptime_seconds: float

class ModelInfo(BaseModel):
    model_path: str
    model_version: str
    classes: List[str]
    confidence_threshold: float

# Startup time
start_time = datetime.now()

def load_model() -> YOLO:
    """Load the YOLO model"""
    global model
    try:
        if os.path.exists(MODEL_PATH):
            model = YOLO(MODEL_PATH)
            logger.info(f"Model loaded from {MODEL_PATH}")
        else:
            # Fallback to default YOLOv8n for demo
            logger.warning(f"Model not found at {MODEL_PATH}, using default YOLOv8n")
            model = YOLO("yolov8n.pt")
        return model
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        raise

@app.on_event("startup")
async def startup_event():
    """Initialize model on startup"""
    load_model()
    logger.info("AI Service started")

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy" if model is not None else "degraded",
        model_loaded=model is not None,
        model_version="yolov8n-drainage-v1.2" if model else "unknown",
        classes=WASTE_CATEGORIES,
        uptime_seconds=(datetime.now() - start_time).total_seconds()
    )

@app.get("/model/info", response_model=ModelInfo)
async def model_info():
    """Get model information"""
    return ModelInfo(
        model_path=MODEL_PATH,
        model_version="yolov8n-drainage-v1.2",
        classes=WASTE_CATEGORIES,
        confidence_threshold=CONFIDENCE_THRESHOLD
    )

def estimate_accumulation_level(detections: List[Detection], frame_area: float) -> tuple[str, float]:
    """
    Estimate waste accumulation level based on detections
    Returns (level, confidence)
    """
    if not detections:
        return "normal", 1.0
    
    # Calculate total detection area as proxy for accumulation
    total_area = sum(d.bbox.width * d.bbox.height for d in detections)
    coverage_ratio = total_area / frame_area if frame_area > 0 else 0
    
    # Weight by confidence
    weighted_confidence = sum(d.confidence for d in detections) / len(detections)
    
    # Determine level based on coverage and detection count
    if coverage_ratio >= ACCUMULATION_THRESHOLDS["overloading"] or len(detections) >= 8:
        return "overloading", weighted_confidence
    elif coverage_ratio >= ACCUMULATION_THRESHOLDS["high"] or len(detections) >= 5:
        return "high", weighted_confidence
    elif coverage_ratio >= ACCUMULATION_THRESHOLDS["moderate"] or len(detections) >= 2:
        return "moderate", weighted_confidence
    else:
        return "normal", weighted_confidence

@app.post("/detect", response_model=DetectionResponse)
async def detect_waste(
    frame_id: str,
    image_data: bytes,
    background_tasks: BackgroundTasks
):
    """
    Detect waste in uploaded image frame
    Expects multipart/form-data with 'image' file
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    start_time = datetime.now()
    
    try:
        # Decode image
        nparr = np.frombuffer(image_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            raise HTTPException(status_code=400, detail="Invalid image data")
        
        frame_height, frame_width = frame.shape[:2]
        frame_area = frame_width * frame_height
        
        # Run inference
        results = model(frame, conf=CONFIDENCE_THRESHOLD, verbose=False)
        
        # Process detections
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    class_id = int(box.cls[0])
                    confidence = float(box.conf[0])
                    xywh = box.xywhn[0].tolist()  # normalized x, y, width, height
                    
                    if class_id < len(WASTE_CATEGORIES):
                        class_name = WASTE_CATEGORIES[class_id]
                    else:
                        class_name = f"unknown_{class_id}"
                    
                    detections.append(Detection(
                        class_id=class_id,
                        class_name=class_name,
                        confidence=confidence,
                        bbox=BoundingBox(
                            x=xywh[0],
                            y=xywh[1],
                            width=xywh[2],
                            height=xywh[3]
                        )
                    ))
        
        # Estimate accumulation level
        accumulation_level, confidence = estimate_accumulation_level(detections, frame_area)
        
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        
        response = DetectionResponse(
            frame_id=frame_id,
            timestamp=datetime.now().isoformat(),
            detections=detections,
            accumulation_level=accumulation_level,
            confidence=confidence,
            processing_time_ms=processing_time,
            model_version="yolov8n-drainage-v1.2"
        )
        
        # Send results to backend asynchronously
        background_tasks.add_task(send_to_backend, response)
        
        return response
        
    except Exception as e:
        logger.error(f"Detection error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

async def send_to_backend(response: DetectionResponse):
    """Send detection results to backend API"""
    try:
        payload = {
            "frame_id": response.frame_id,
            "detections": [
                {
                    "class_id": d.class_id,
                    "class_name": d.class_name,
                    "confidence": d.confidence,
                    "bbox": [d.bbox.x, d.bbox.y, d.bbox.width, d.bbox.height]
                }
                for d in response.detections
            ],
            "accumulation_level": response.accumulation_level,
            "confidence": response.confidence,
            "processing_time_ms": response.processing_time_ms,
            "model_version": response.model_version,
            "timestamp": response.timestamp,
            "is_demo": False
        }
        
        # Send to backend AI detection endpoint
        requests.post(
            f"{BACKEND_URL}/api/ai/detection",
            json=payload,
            timeout=5
        )
        
        # If overloading detected, also send overloading event
        if response.accumulation_level == "overloading":
            overload_payload = {
                "camera_frame_id": response.frame_id,
                "ai_detection_id": f"ai-{response.frame_id}",
                "accumulation_level": response.accumulation_level,
                "detected_categories": [d.class_name for d in response.detections],
                "max_confidence": response.confidence,
                "flow_rate_at_detection": 0,  # Will be filled by backend
                "is_confirmed": True,
                "timestamp": response.timestamp,
                "is_demo": False
            }
            requests.post(
                f"{BACKEND_URL}/api/ai/overloading",
                json=overload_payload,
                timeout=5
            )
            
    except Exception as e:
        logger.warning(f"Failed to send to backend: {e}")

@app.post("/detect/url")
async def detect_from_url(
    frame_id: str,
    image_url: str,
    background_tasks: BackgroundTasks
):
    """Detect waste from image URL"""
    try:
        response = requests.get(image_url, timeout=10)
        response.raise_for_status()
        return await detect_waste(frame_id, response.content, background_tasks)
    except Exception as e:
        logger.error(f"URL detection error: {e}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch image: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8001,
        reload=True,
        log_level="info"
    )