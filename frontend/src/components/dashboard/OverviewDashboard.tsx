'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Waves,
  Package,
  Video,
  Cpu,
  Filter,
  Box,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber, formatFlowRate, formatVolume, formatDistance, getChamberStatusColor, getAccumulationLevelColor } from '@/lib/utils';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  danger: 'hsl(var(--destructive))',
  info: 'hsl(var(--info))',
  muted: 'hsl(var(--muted-foreground))',
};

export function OverviewDashboard() {
  const {
    ultrasonicReading,
    flowReading,
    esp32Status,
    cameraStatus,
    aiModelStatus,
    aiDetection,
    wasteAccumulationEvent,
    overloadingDetection,
    primaryFilter,
    secondaryFilter,
    chamberData,
    systemHealth,
    alerts,
    flowHistory,
    ultrasonicHistory,
    unreadAlertsCount,
  } = useData();

  // System Health Indicators
  const healthIndicators = [
    {
      label: 'Overall System Health',
      value: systemHealth?.overall || 'unknown',
      icon: Shield,
      color: systemHealth?.overall === 'healthy' ? 'success' : systemHealth?.overall === 'degraded' ? 'warning' : 'danger',
    },
    {
      label: 'Water Flow Status',
      value: flowReading?.flow_status || 'unknown',
      icon: Waves,
      color: flowReading?.flow_status === 'normal' ? 'success' : flowReading?.flow_status === 'low' ? 'warning' : 'danger',
    },
    {
      label: 'Current Flow Rate',
      value: flowReading ? formatFlowRate(flowReading.flow_rate_lpm) : 'N/A',
      icon: Activity,
      color: 'primary',
      isValue: true,
    },
    {
      label: 'Waste Accumulation',
      value: aiDetection?.accumulation_level || 'unknown',
      icon: Package,
      color: aiDetection?.accumulation_level === 'normal' ? 'success' : 
             aiDetection?.accumulation_level === 'moderate' ? 'info' :
             aiDetection?.accumulation_level === 'high' ? 'warning' : 'danger',
    },
    {
      label: 'AI Detection Status',
      value: aiModelStatus?.connection_status || 'unknown',
      icon: Video,
      color: aiModelStatus?.connection_status === 'connected' ? 'success' : 'danger',
    },
    {
      label: 'Chamber Fill Level',
      value: chamberData ? `${chamberData.fill_percentage.toFixed(1)}%` : 'N/A',
      icon: Box,
      color: chamberData && chamberData.fill_percentage > 90 ? 'danger' : 
             chamberData && chamberData.fill_percentage > 75 ? 'warning' : 'success',
    },
    {
      label: 'Primary Filter',
      value: primaryFilter?.status || 'unknown',
      icon: Filter,
      color: primaryFilter?.status === 'clean' ? 'success' : 
             primaryFilter?.status === 'accumulating' ? 'info' : 'warning',
    },
    {
      label: 'Secondary Filter',
      value: secondaryFilter?.status || 'unknown',
      icon: Filter,
      color: secondaryFilter?.status === 'clean' ? 'success' : 
             secondaryFilter?.status === 'accumulating' ? 'info' : 'warning',
    },
    {
      label: 'Mechanical System',
      value: 'operational',
      icon: Cpu,
      color: 'success',
    },
    {
      label: 'Active Alerts',
      value: `${unreadAlertsCount}`,
      icon: AlertTriangle,
      color: unreadAlertsCount > 0 ? 'danger' : 'success',
      badge: unreadAlertsCount > 0,
    },
  ];

  // Critical Alerts
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active').slice(0, 3);

  // Recent AI Detections
  const recentDetections = aiDetection?.detections.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Overview</h1>
          <p className="text-muted-foreground mt-1">
            Real-time monitoring of Smart Drainage System - Station Alpha
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm">
            <Wifi className="w-4 h-4" />
            Refresh
          </Button>
          <Button variant="primary" size="sm">
            <Shield className="w-4 h-4" />
            Run Diagnostics
          </Button>
        </div>
      </div>

      {/* Health Indicators Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {healthIndicators.map((indicator, index) => (
          <MetricCard
            key={index}
            label={indicator.label}
            value={indicator.value}
            icon={indicator.icon}
            color={indicator.color as 'success' | 'warning' | 'danger' | 'primary' | 'info'}
            isValue={indicator.isValue}
            badge={indicator.badge}
          />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Flow Rate Chart */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Waves className="w-5 h-5 text-primary" />
                Water Flow Rate (24h)
              </CardTitle>
              <Badge variant="outline" size="sm">
                L/min
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={flowHistory.slice(-144)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatFlowRate(value), 'Flow Rate']}
                    />
                    <Area
                      type="monotone"
                      dataKey="flow_rate_lpm"
                      stroke={COLORS.primary}
                      fillOpacity={1}
                      fill="url(#flowGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.primary }} />
                    Current: {flowReading ? formatFlowRate(flowReading.flow_rate_lpm) : 'N/A'}
                  </span>
                  <span className="flex items-center gap-1 text-success">
                    <TrendingUp className="w-3 h-3" />
                    Total: {flowReading ? formatVolume(flowReading.total_volume_l) : 'N/A'}
                  </span>
                </div>
                <StatusBadge status={flowReading?.flow_status || 'unknown'} size="sm" />
              </div>
            </CardContent>
          </Card>

          {/* Chamber Fill Level Chart */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-warning" />
                Waste Chamber Fill Level (24h)
              </CardTitle>
              <Badge variant="outline" size="sm">
                %
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ultrasonicHistory.slice(-144)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="chamberGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, 'Fill Level']}
                    />
                    <Area
                      type="monotone"
                      dataKey="fill_percentage"
                      stroke={COLORS.warning}
                      fillOpacity={1}
                      fill="url(#chamberGradient)"
                      strokeWidth={2}
                    />
                    {/* Threshold lines */}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.warning }} />
                    Current: {chamberData ? `${chamberData.fill_percentage.toFixed(1)}%` : 'N/A'}
                  </span>
                  <span className="flex items-center gap-1" style={{ color: getChamberStatusColor(chamberData?.condition || 'normal') }}>
                    {chamberData ? chamberData.condition.replace('_', ' ').toUpperCase() : 'N/A'}
                  </span>
                </div>
                <StatusBadge status={chamberData?.condition || 'unknown'} size="sm" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - AI Detection & Alerts */}
        <div className="space-y-6">
          {/* AI Detection Status */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Video className="w-5 h-5 text-info" />
                AI Waste Detection
              </CardTitle>
              <StatusBadge status={aiModelStatus?.connection_status || 'disconnected'} size="sm" />
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Accumulation Level */}
              <div className="p-4 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">Accumulation Level</span>
                  <Badge 
                    variant={aiDetection?.accumulation_level === 'overloading' ? 'danger' : 
                           aiDetection?.accumulation_level === 'high' ? 'warning' :
                           aiDetection?.accumulation_level === 'moderate' ? 'info' : 'success'}
                    size="md"
                    className="text-sm"
                  >
                    {aiDetection?.accumulation_level?.toUpperCase() || 'UNKNOWN'}
                  </Badge>
                </div>
                <div className="h-2 bg-background rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${aiDetection?.confidence || 0 * 100}%`,
                      backgroundColor: getAccumulationLevelColor(aiDetection?.accumulation_level || 'normal'),
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Confidence: {((aiDetection?.confidence ?? 0) * 100).toFixed(1)}% • 
                  {aiDetection?.detections.length || 0} objects detected
                </p>
              </div>

              {/* Detected Objects */}
              <div>
                <h4 className="text-sm font-medium text-foreground mb-3">Detected Objects</h4>
                {recentDetections.length > 0 ? (
                  <div className="space-y-2">
                    {recentDetections.map((detection, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                            <Package className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground capitalize">
                              {detection.class_name.replace(/_/g, ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Confidence: {(detection.confidence * 100).toFixed(1)}%
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" size="sm">
                          {(detection.confidence * 100).toFixed(0)}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    <Video className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No waste detected</p>
                    <p className="text-xs">Waiting for camera feed...</p>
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
                    <div>
                      <p className="font-semibold text-destructive">OVERLOADING DETECTED</p>
                      <p className="text-sm text-muted-foreground">
                        {overloadingDetection.detected_categories.join(', ')} • 
                        Flow: {formatFlowRate(overloadingDetection.flow_rate_at_detection)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Critical Alerts */}
          <Card className="chart-container">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-destructive" />
                Critical Alerts
              </CardTitle>
              <Badge variant={unreadAlertsCount > 0 ? 'danger' : 'success'} size="sm">
                {unreadAlertsCount} active
              </Badge>
            </CardHeader>
            <CardContent>
              {criticalAlerts.length > 0 ? (
                <div className="space-y-3">
                  {criticalAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                    >
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground">{alert.title}</p>
                          <p className="text-sm text-muted-foreground">{alert.description}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <CheckCircle className="w-12 h-12 text-success mx-auto mb-3" />
                  <p className="text-foreground">No critical alerts</p>
                  <p className="text-sm text-muted-foreground mt-1">All systems operating normally</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* System Components Status Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <ComponentStatusCard
          title="ESP32 Controller"
          icon={Cpu}
          status={esp32Status?.connection_status || 'disconnected'}
          details={[
            { label: 'WiFi', value: esp32Status?.wifi_connected ? `Connected (${esp32Status?.wifi_rssi} dBm)` : 'Disconnected' },
            { label: 'Uptime', value: esp32Status ? `${Math.floor(esp32Status.uptime_seconds / 3600)}h ${Math.floor((esp32Status.uptime_seconds % 3600) / 60)}m` : 'N/A' },
            { label: 'Free Heap', value: esp32Status ? `${Math.floor(esp32Status.free_heap / 1024)} KB` : 'N/A' },
            { label: 'Firmware', value: esp32Status?.firmware_version || 'N/A' },
          ]}
        />
        <ComponentStatusCard
          title="Camera System"
          icon={Video}
          status={cameraStatus?.connection_status || 'disconnected'}
          details={[
            { label: 'Resolution', value: cameraStatus?.resolution || 'N/A' },
            { label: 'FPS', value: cameraStatus?.fps ? `${cameraStatus.fps}` : 'N/A' },
            { label: 'Last Frame', value: cameraStatus?.last_frame ? new Date(cameraStatus.last_frame).toLocaleTimeString() : 'N/A' },
            { label: 'Stream', value: cameraStatus?.stream_url ? 'Active' : 'Inactive' },
          ]}
        />
        <ComponentStatusCard
          title="AI Model Server"
          icon={Activity}
          status={aiModelStatus?.connection_status || 'disconnected'}
          details={[
            { label: 'Model', value: aiModelStatus?.model_version || 'N/A' },
            { label: 'Classes', value: aiModelStatus?.classes.length ? `${aiModelStatus.classes.length}` : 'N/A' },
            { label: 'Avg Inference', value: aiModelStatus ? `${aiModelStatus.avg_inference_time_ms}ms` : 'N/A' },
            { label: 'Last Inference', value: aiModelStatus?.last_inference ? new Date(aiModelStatus.last_inference).toLocaleTimeString() : 'N/A' },
          ]}
        />
        <ComponentStatusCard
          title="Mechanical System"
          icon={Cpu}
          status="operational"
          details={[
            { label: 'MG996R Servo', value: 'Idle (0°)' },
            { label: 'SG90 Servo', value: 'Idle (90°)' },
            { label: 'Rake/Pusher', value: 'Ready' },
            { label: 'Bypass', value: 'Open' },
          ]}
        />
      </div>
    </div>
  );
}

// Metric Card Component
interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
  isValue?: boolean;
  badge?: boolean;
}

function MetricCard({ label, value, icon: Icon, color, isValue, badge }: MetricCardProps) {
  const colorMap = {
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-destructive',
    primary: 'text-primary',
    info: 'text-info',
  };

  const bgMap = {
    success: 'bg-success/10',
    warning: 'bg-warning/10',
    danger: 'bg-destructive/10',
    primary: 'bg-primary/10',
    info: 'bg-info/10',
  };

  return (
    <Card className="metric-card">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
            <p className={cn('text-2xl font-bold', isValue ? 'text-foreground' : colorMap[color])}>
              {value}
            </p>
          </div>
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', bgMap[color])}>
            <Icon className={cn('w-5 h-5', colorMap[color])} />
          </div>
        </div>
        {badge && (
          <div className="mt-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'hsl(var(--destructive))' }} />
            <span className="text-xs text-muted-foreground">Active alerts</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Component Status Card
interface ComponentStatusCardProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  status: string;
  details: { label: string; value: string }[];
}

function ComponentStatusCard({ title, icon: Icon, status, details }: ComponentStatusCardProps) {
  return (
    <Card className="metric-card">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-primary" />
          {title}
          <span className="ml-auto">
            <StatusBadge status={status} size="sm" />
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {details.map((detail, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{detail.label}</span>
              <span className="text-foreground font-medium">{detail.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}