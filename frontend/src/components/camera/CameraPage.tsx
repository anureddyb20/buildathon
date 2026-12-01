'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Video,
  Camera,
  CameraOff,
  Expand,
  Minimize,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  RotateCcw,
  Play,
  Pause,
  Zap,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber } from '@/lib/utils';

export function CameraPage() {
  const {
    cameraFrame,
    cameraStatus,
    aiDetection,
    aiModelStatus,
    wasteAccumulationEvent,
    overloadingDetection,
    overloadingHistory,
    simulateAIDetection,
    simulateOverloadingEvent,
  } = useData();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDetections, setShowDetections] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Simulate camera stream (in production, this would be WebRTC or MJPEG)
  useEffect(() => {
    if (cameraFrame?.image_url && videoRef.current) {
      // In demo mode, we'll use a placeholder image
      // Real implementation would connect to WebRTC/MJPEG stream
    }
  }, [cameraFrame]);

  const handleSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `drainage-snapshot-${Date.now()}.jpg`;
        link.click();
      }
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (!isFullscreen) {
        videoRef.current.requestFullscreen().catch(console.error);
      } else {
        document.exitFullscreen().catch(console.error);
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Live Camera & AI Detection</h1>
          <p className="text-muted-foreground mt-1">
            Real-time drainage channel monitoring with waste detection
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={simulateAIDetection}>
            <RotateCcw className="w-4 h-4" />
            Simulate Detection
          </Button>
          <Button variant="danger" size="sm" onClick={simulateOverloadingEvent}>
            <Zap className="w-4 h-4" />
            Simulate Overloading
          </Button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Camera Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* Camera Feed */}
          <Card className="chart-container overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Video className="w-5 h-5 text-primary" />
                Live Camera Feed
              </CardTitle>
              <div className="flex items-center gap-3">
                <StatusBadge status={cameraStatus?.connection_status || 'disconnected'} size="sm" />
                {cameraStatus?.connection_status === 'connected' ? (
                  <Badge variant="success" size="sm" dot>LIVE</Badge>
                ) : (
                  <Badge variant="danger" size="sm" dot>OFFLINE</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative aspect-video bg-background overflow-hidden">
                {/* Camera Stream Placeholder */}
                {cameraStatus?.connection_status === 'connected' && cameraFrame ? (
                  <>
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      playsInline
                      src={cameraFrame.image_url}
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    {/* AI Detection Overlay */}
                    {showDetections && aiDetection && (
                      <AIDetectionOverlay
                        detections={aiDetection.detections}
                        confidenceThreshold={confidenceThreshold}
                        frameWidth={cameraFrame.width}
                        frameHeight={cameraFrame.height}
                      />
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8">
                    <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mb-4">
                      {cameraStatus?.connection_status === 'connecting' ? (
                        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <CameraOff className="w-12 h-12 text-muted-foreground" />
                      )}
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-1">
                      {cameraStatus?.connection_status === 'connecting' ? 'Connecting...' : 'Camera Offline'}
                    </h3>
                    <p className="text-sm text-muted-foreground text-center max-w-xs">
                      {cameraStatus?.error_message || 'No camera feed available. Check connection and camera status.'}
                    </p>
                    {cameraStatus?.connection_status !== 'connecting' && (
                      <Button variant="primary" size="sm" className="mt-4" onClick={simulateAIDetection}>
                        <RotateCcw className="w-4 h-4" />
                        Simulate Camera Feed
                      </Button>
                    )}
                  </div>
                )}

                {/* Camera Controls Overlay */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-background/80 backdrop-blur-sm border-t border-border/50">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={showDetections}
                        onChange={(e) => setShowDetections(e.target.checked)}
                        className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                      />
                      Show AI Detections
                    </label>
                    {showDetections && (
                      <div className="flex items-center gap-2 ml-4">
                        <label className="text-xs text-muted-foreground">Confidence:</label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={confidenceThreshold}
                          onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                          className="w-32 h-1 accent-primary"
                        />
                        <span className="text-xs text-muted-foreground w-10">{Math.round(confidenceThreshold * 100)}%</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {cameraFrame ? `Frame: ${new Date(cameraFrame.timestamp).toLocaleTimeString()}` : 'No frame'}
                    </span>
                    <Button variant="ghost" size="icon" onClick={handleSnapshot} aria-label="Capture snapshot">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={handleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
                      {isFullscreen ? <Minimize className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Detection Results */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-info" />
                AI Detection Results
              </CardTitle>
              <StatusBadge status={aiModelStatus?.connection_status || 'disconnected'} size="sm" />
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Accumulation Level */}
              <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-foreground">Waste Accumulation Level</h4>
                  <Badge 
                    variant={aiDetection?.accumulation_level === 'overloading' ? 'danger' : 
                           aiDetection?.accumulation_level === 'high' ? 'warning' :
                           aiDetection?.accumulation_level === 'moderate' ? 'info' : 'success'}
                    size="lg"
                    className="text-sm"
                  >
                    {aiDetection?.accumulation_level?.toUpperCase() || 'UNKNOWN'}
                  </Badge>
                </div>
                <div className="h-3 bg-background rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(aiDetection?.confidence || 0) * 100}%`,
                      backgroundColor: aiDetection?.accumulation_level === 'overloading' ? 'hsl(var(--destructive))' :
                                     aiDetection?.accumulation_level === 'high' ? 'hsl(var(--warning))' :
                                     aiDetection?.accumulation_level === 'moderate' ? 'hsl(var(--info))' : 'hsl(var(--success))',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-sm text-muted-foreground">
                  <span>Confidence: {((aiDetection?.confidence ?? 0) * 100).toFixed(1)}%</span>
                  <span>Objects: {aiDetection?.detections.length || 0}</span>
                  <span>Model: {aiModelStatus?.model_version || 'N/A'}</span>
                </div>
              </div>

              {/* Detected Objects Grid */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Detected Objects</h4>
                {aiDetection?.detections.length && aiDetection.detections.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {aiDetection.detections
                      .filter(d => d.confidence >= confidenceThreshold)
                      .map((detection, index) => (
                        <DetectionCard key={index} detection={detection} />
                      ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    <EyeOff className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No objects detected above threshold</p>
                    <p className="text-xs mt-1">Adjust confidence threshold or wait for detection</p>
                  </div>
                )}
              </div>

              {/* Overloading Alert */}
              {overloadingDetection && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 animate-in">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-destructive">OVERLOADING DETECTED</p>
                      <p className="text-sm text-muted-foreground">
                        {overloadingDetection.detected_categories.join(', ')} • 
                        Max Confidence: {(overloadingDetection.max_confidence * 100).toFixed(1)}% • 
                        Flow: {overloadingDetection.flow_rate_at_detection.toFixed(2)} L/min
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Detected: {new Date(overloadingDetection.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="danger" size="sm">CONFIRMED</Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - AI Model Status & History */}
        <div className="space-y-6">
          {/* AI Model Status */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-info" />
                AI Model Status
              </CardTitle>
              <StatusBadge status={aiModelStatus?.connection_status || 'disconnected'} size="sm" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Model Version</span>
                  <p className="font-mono text-foreground">{aiModelStatus?.model_version || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Classes</span>
                  <p className="font-mono text-foreground">{aiModelStatus?.classes.length || 0}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Avg Inference</span>
                  <p className="font-mono text-foreground">{aiModelStatus?.avg_inference_time_ms || 0}ms</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Inference</span>
                  <p className="font-mono text-foreground">
                    {aiModelStatus?.last_inference ? new Date(aiModelStatus.last_inference).toLocaleTimeString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-medium text-foreground mb-3">Trained Classes</h4>
                <div className="flex flex-wrap gap-2">
                  {aiModelStatus?.classes.map((cls, index) => (
                    <Badge key={index} variant="outline" size="sm">
                      {cls.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              {aiModelStatus?.error_message && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                  <p className="text-sm text-destructive">{aiModelStatus.error_message}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Camera Configuration */}
          <Card className="chart-container">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Camera Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-muted-foreground">Resolution</span>
                  <p className="font-mono text-foreground">{cameraStatus?.resolution || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">FPS</span>
                  <p className="font-mono text-foreground">{cameraStatus?.fps || 0}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Stream URL</span>
                  <p className="font-mono text-xs text-foreground truncate max-w-full">
                    {cameraStatus?.stream_url || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status</span>
                  <StatusBadge status={cameraStatus?.connection_status || 'disconnected'} size="sm" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Overloading Events */}
          <Card className="chart-container">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Recent Overloading Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              {overloadingHistory.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {overloadingHistory.slice(0, 10).map((event) => (
                    <div key={event.id} className="p-3 rounded-lg bg-secondary/30 border border-border/50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm text-foreground">
                          {event.accumulation_level.toUpperCase()}
                        </span>
                        <Badge variant="danger" size="sm">
                          {(event.max_confidence * 100).toFixed(0)}%
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {event.detected_categories.join(', ')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.timestamp).toLocaleString()} • Flow: {event.flow_rate_at_detection.toFixed(2)} L/min
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <CheckCircle className="w-10 h-10 mx-auto mb-2 text-success" />
                  <p className="text-sm">No overloading events recorded</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// AI Detection Overlay Component
interface AIDetectionOverlayProps {
  detections: Array<{
    class_id: number;
    class_name: string;
    confidence: number;
    bbox: [number, number, number, number];
  }>;
  confidenceThreshold: number;
  frameWidth: number;
  frameHeight: number;
}

function AIDetectionOverlay({ detections, confidenceThreshold, frameWidth, frameHeight }: AIDetectionOverlayProps) {
  const filteredDetections = detections.filter(d => d.confidence >= confidenceThreshold);

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${frameWidth} ${frameHeight}`}>
      {filteredDetections.map((detection, index) => {
        const [x, y, width, height] = detection.bbox;
        const px = x * frameWidth;
        const py = y * frameHeight;
        const pw = width * frameWidth;
        const ph = height * frameHeight;

        // Color based on confidence
        const color = detection.confidence > 0.8 ? 'hsl(var(--success))' :
                      detection.confidence > 0.6 ? 'hsl(var(--warning))' : 'hsl(var(--info))';

        return (
          <g key={index}>
            <rect
              x={px}
              y={py}
              width={pw}
              height={ph}
              stroke={color}
              strokeWidth="2"
              fill="none"
              rx={4}
            />
            <rect
              x={px}
              y={py - 20}
              width={Math.max(pw, 100)}
              height={20}
              fill={color}
              rx={2}
            />
            <text
              x={px + 4}
              y={py - 6}
              fill="white"
              fontSize="11"
              fontWeight="bold"
              fontFamily="system-ui, sans-serif"
            >
              {detection.class_name.replace(/_/g, ' ')} {(detection.confidence * 100).toFixed(0)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Detection Card Component
interface DetectionCardProps {
  detection: {
    class_id: number;
    class_name: string;
    confidence: number;
    bbox: [number, number, number, number];
  };
}

function DetectionCard({ detection }: DetectionCardProps) {
  const confidencePercent = (detection.confidence * 100).toFixed(1);
  const color = detection.confidence > 0.8 ? 'success' : detection.confidence > 0.6 ? 'warning' : 'info';

  return (
    <div className="p-3 rounded-lg bg-secondary/30 border border-border/50">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-foreground capitalize">{detection.class_name.replace(/_/g, ' ')}</h4>
        <Badge variant={color} size="sm">{confidencePercent}%</Badge>
      </div>
      <div className="h-2 bg-background rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${confidencePercent}%`,
            backgroundColor: color === 'success' ? 'hsl(var(--success))' :
                           color === 'warning' ? 'hsl(var(--warning))' : 'hsl(var(--info))',
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        Position: {detection.bbox.map(v => (v * 100).toFixed(0)).join(', ')}%
      </p>
    </div>
  );
}