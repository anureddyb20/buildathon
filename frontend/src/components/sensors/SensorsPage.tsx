'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  Activity, 
  Waves, 
  Cpu, 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber, formatFlowRate, formatVolume, formatDistance, getChamberStatusColor } from '@/lib/utils';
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
};

export function SensorsPage() {
  const {
    ultrasonicReading,
    flowReading,
    esp32Status,
    ultrasonicHistory,
    flowHistory,
    simulateUltrasonicReading,
    simulateFlowReading,
  } = useData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Live Sensor Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Real-time readings from ultrasonic and flow sensors
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={simulateUltrasonicReading}>
            <RotateCcw className="w-4 h-4" />
            Simulate Ultrasonic
          </Button>
          <Button variant="secondary" size="sm" onClick={simulateFlowReading}>
            <RotateCcw className="w-4 h-4" />
            Simulate Flow
          </Button>
        </div>
      </div>

      {/* ESP32 Controller Status */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" />
            ESP32 Controller Status
          </CardTitle>
          <div className="flex items-center gap-3">
            <StatusBadge status={esp32Status?.connection_status || 'disconnected'} size="sm" />
            {esp32Status?.wifi_connected ? (
              <Badge variant="success" size="sm" dot>
                WiFi Connected
              </Badge>
            ) : (
              <Badge variant="danger" size="sm" dot>
                WiFi Disconnected
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Device ID</p>
              <p className="font-mono text-sm text-foreground">{esp32Status?.device_id || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Firmware</p>
              <p className="font-mono text-sm text-foreground">{esp32Status?.firmware_version || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Uptime</p>
              <p className="font-mono text-sm text-foreground">
                {esp32Status ? `${Math.floor(esp32Status.uptime_seconds / 3600)}h ${Math.floor((esp32Status.uptime_seconds % 3600) / 60)}m` : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Free Heap</p>
              <p className="font-mono text-sm text-foreground">
                {esp32Status ? `${Math.floor(esp32Status.free_heap / 1024)} KB` : 'N/A'}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">WiFi Signal</p>
              <p className="font-mono text-sm text-foreground">
                {esp32Status?.wifi_connected ? `${esp32Status.wifi_rssi} dBm` : 'Disconnected'}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Last Communication</p>
              <p className="font-mono text-sm text-foreground">
                {esp32Status?.last_communication ? new Date(esp32Status.last_communication).toLocaleString() : 'Never'}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Sensor Communication</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Ultrasonic: </span>
                  <StatusBadge status={esp32Status?.sensor_communication.ultrasonic || 'offline'} size="sm" />
                </div>
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Flow: </span>
                  <StatusBadge status={esp32Status?.sensor_communication.flow || 'offline'} size="sm" />
                </div>
              </div>
            </div>
            {esp32Status?.controller_errors.length && esp32Status.controller_errors.length > 0 && (
              <div className="sm:col-span-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Controller Errors</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {esp32Status.controller_errors.map((error, i) => (
                    <Badge key={i} variant="danger" size="sm">{error}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Sensor Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ultrasonic Sensor */}
        <Card className="chart-container">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-warning" />
              Ultrasonic Sensor (HC-SR04)
            </CardTitle>
            <StatusBadge status={ultrasonicReading?.sensor_status || 'offline'} size="sm" />
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Reading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricValue
                label="Distance"
                value={ultrasonicReading ? formatDistance(ultrasonicReading.distance_cm) : 'N/A'}
                unit="cm"
                icon={<Activity className="w-5 h-5" />}
                color="warning"
              />
              <MetricValue
                label="Fill Level"
                value={ultrasonicReading ? `${ultrasonicReading.fill_percentage.toFixed(1)}%` : 'N/A'}
                unit="%"
                icon={<Activity className="w-5 h-5" />}
                color={ultrasonicReading && ultrasonicReading.fill_percentage > 75 ? 'danger' : 'warning'}
              />
              <MetricValue
                label="Remaining Capacity"
                value={ultrasonicReading ? formatDistance(ultrasonicReading.remaining_capacity_cm) : 'N/A'}
                unit="cm"
                icon={<Activity className="w-5 h-5" />}
                color="info"
              />
              <MetricValue
                label="Chamber Status"
                value={ultrasonicReading?.chamber_status.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                icon={<AlertCircle className="w-5 h-5" />}
                color={getChamberStatusColor(ultrasonicReading?.chamber_status || 'normal')}
                isStatus
              />
            </div>

            {/* Chamber Visual */}
            <ChamberVisual fillPercentage={ultrasonicReading?.fill_percentage || 0} />

            {/* Historical Chart */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Distance History (24h)</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ultrasonicHistory.slice(-144)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                      tickFormatter={(value) => `${value} cm`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: number) => [formatDistance(value), 'Distance']}
                    />
                    <Line
                      type="monotone"
                      dataKey="distance_cm"
                      stroke={COLORS.warning}
                      strokeWidth={2}
                      dot={false}
                    />
                    {/* Threshold lines */}
                    <Line type="monotone" dataKey="distance_cm" stroke={COLORS.danger} strokeWidth={1} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sensor Details */}
            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-foreground mb-3">Sensor Details</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Mount Height:</span>
                  <span className="ml-2 font-mono">55 cm</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Chamber Height:</span>
                  <span className="ml-2 font-mono">50 cm</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Min Distance:</span>
                  <span className="ml-2 font-mono">5 cm</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Distance:</span>
                  <span className="ml-2 font-mono">55 cm</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Reading:</span>
                  <span className="ml-2 font-mono">
                    {ultrasonicReading ? new Date(ultrasonicReading.timestamp).toLocaleTimeString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Reading ID:</span>
                  <span className="ml-2 font-mono text-xs">{ultrasonicReading?.id || 'N/A'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Flow Sensor */}
        <Card className="chart-container">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Waves className="w-5 h-5 text-info" />
              Flow Sensor (YF-S201)
            </CardTitle>
            <StatusBadge status={flowReading?.sensor_status || 'offline'} size="sm" />
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Reading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricValue
                label="Flow Rate"
                value={flowReading ? formatFlowRate(flowReading.flow_rate_lpm) : 'N/A'}
                unit="L/min"
                icon={<Waves className="w-5 h-5" />}
                color={flowReading && flowReading.flow_rate_lpm < 2 ? 'danger' : flowReading && flowReading.flow_rate_lpm < 5 ? 'warning' : 'success'}
              />
              <MetricValue
                label="Total Volume"
                value={flowReading ? formatVolume(flowReading.total_volume_l) : 'N/A'}
                unit="L"
                icon={<Waves className="w-5 h-5" />}
                color="info"
              />
              <MetricValue
                label="Pulse Count"
                value={flowReading ? formatNumber(flowReading.pulse_count) : 'N/A'}
                unit="pulses"
                icon={<Waves className="w-5 h-5" />}
                color="primary"
              />
              <MetricValue
                label="Flow Status"
                value={flowReading?.flow_status.toUpperCase() || 'UNKNOWN'}
                icon={<AlertCircle className="w-5 h-5" />}
                color={
                  flowReading?.flow_status === 'normal' ? 'success' :
                  flowReading?.flow_status === 'low' ? 'warning' :
                  flowReading?.flow_status === 'zero' ? 'danger' : 'danger'
                }
                isStatus
              />
            </div>

            {/* Flow Visual */}
            <FlowVisual flowRate={flowReading?.flow_rate_lpm || 0} status={flowReading?.flow_status || 'unknown'} />

            {/* Historical Chart */}
            <div>
              <h4 className="text-sm font-medium text-foreground mb-3">Flow Rate History (24h)</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={flowHistory.slice(-144)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.info} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={COLORS.info} stopOpacity={0} />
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
                      tickFormatter={(value) => formatFlowRate(value)}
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
                      stroke={COLORS.info}
                      fillOpacity={1}
                      fill="url(#flowGradient)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sensor Details */}
            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-medium text-foreground mb-3">Sensor Configuration</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Conversion Factor:</span>
                  <span className="ml-2 font-mono">{flowReading?.conversion_factor || 450} pulses/L</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Pipe Diameter:</span>
                  <span className="ml-2 font-mono">50 mm</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Low Flow Threshold:</span>
                  <span className="ml-2 font-mono">2 L/min</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Zero Flow Threshold:</span>
                  <span className="ml-2 font-mono">0.1 L/min</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Reading:</span>
                  <span className="ml-2 font-mono">
                    {flowReading ? new Date(flowReading.timestamp).toLocaleTimeString() : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Reading ID:</span>
                  <span className="ml-2 font-mono text-xs">{flowReading?.id || 'N/A'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sensor Alerts */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-destructive" />
            Sensor Alerts & Warnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AlertItem
              icon={AlertCircle}
              color="danger"
              title="Zero Flow Warning"
              description="Flow rate at 0 L/min for >30 seconds"
              status={flowReading?.flow_status === 'zero' ? 'active' : 'inactive'}
            />
            <AlertItem
              icon={TrendingDown}
              color="warning"
              title="Low Flow Warning"
              description="Flow rate below 2 L/min threshold"
              status={flowReading?.flow_status === 'low' ? 'active' : 'inactive'}
            />
            <AlertItem
              icon={Activity}
              color="danger"
              title="Abnormal Flow"
              description="Flow rate exceeds 50 L/min (possible sensor error)"
              status={flowReading?.flow_status === 'abnormal' ? 'active' : 'inactive'}
            />
            <AlertItem
              icon={Activity}
              color="warning"
              title="Chamber Nearly Full"
              description="Ultrasonic reading >75% fill level"
              status={ultrasonicReading && ultrasonicReading.fill_percentage > 75 ? 'active' : 'inactive'}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Metric Value Component
interface MetricValueProps {
  label: string;
  value: string;
  unit?: string;
  icon: React.ReactNode;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
  isStatus?: boolean;
}

function MetricValue({ label, value, unit, icon, color, isStatus }: MetricValueProps) {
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
    <div className="p-4 rounded-lg border border-border/50 bg-secondary/30">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', bgMap[color])}>
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={cn('text-2xl font-bold', isStatus ? 'text-foreground' : colorMap[color])}>
          {value}
        </span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}

// Chamber Visual Component
function ChamberVisual({ fillPercentage }: { fillPercentage: number }) {
  const clampedFill = Math.max(0, Math.min(100, fillPercentage));
  
  return (
    <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-foreground">Chamber Fill Visualization</h4>
        <Badge variant="outline" size="sm">{clampedFill.toFixed(1)}%</Badge>
      </div>
      <div className="relative">
        {/* Chamber outline */}
        <div className="relative w-full max-w-xs mx-auto">
          <div className="relative h-48 border-2 border-border rounded-t-lg overflow-hidden bg-background">
            {/* Waste fill */}
            <div
              className="absolute bottom-0 left-0 right-0 transition-all duration-500"
              style={{
                height: `${clampedFill}%`,
                background: clampedFill > 90 
                  ? 'linear-gradient(to top, hsl(var(--destructive)), hsl(var(--destructive)/0.7))'
                  : clampedFill > 75
                  ? 'linear-gradient(to top, hsl(var(--warning)), hsl(var(--warning)/0.7))'
                  : clampedFill > 30
                  ? 'linear-gradient(to top, hsl(var(--warning)/0.8), hsl(var(--info)/0.6))'
                  : 'linear-gradient(to top, hsl(var(--info)/0.6), hsl(var(--success)/0.4))',
              }}
            />
            {/* Level markers */}
            <div className="absolute left-0 right-0 top-0 bottom-0 pointer-events-none">
              {[25, 50, 75, 90].map((level) => (
                <div
                  key={level}
                  className="absolute border-t border-border/30"
                  style={{ bottom: `${level}%` }}
                />
              ))}
            </div>
          </div>
          {/* Distance indicator */}
          <div className="absolute -right-10 top-1/2 -translate-y-1/2 text-right w-8 text-xs text-muted-foreground">
            <div className="mb-1">55 cm</div>
            <div className="h-16 border-l border-border/30" />
            <div className="mt-1">5 cm</div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-6 mt-4 text-sm text-muted-foreground">
        <span>Empty: 55 cm</span>
        <span>Full: 5 cm</span>
      </div>
    </div>
  );
}

// Flow Visual Component
function FlowVisual({ flowRate, status }: { flowRate: number; status: string }) {
  const isFlowing = flowRate > 0.1;
  const normalizedFlow = Math.min(flowRate / 30, 1); // Normalize to 30 L/min max
  
  return (
    <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-foreground">Flow Visualization</h4>
        <Badge variant={status === 'normal' ? 'success' : status === 'low' ? 'warning' : 'danger'} size="sm">
          {status.toUpperCase()}
        </Badge>
      </div>
      <div className="relative h-20 flex items-center">
        {/* Pipe */}
        <div className="absolute left-0 right-20 h-4 bg-border/50 rounded-full overflow-hidden">
          {isFlowing && (
            <div
              className="absolute top-0 bottom-0 rounded-full animate-flow"
              style={{
                width: `${normalizedFlow * 100}%`,
                background: status === 'normal' 
                  ? 'linear-gradient(90deg, hsl(var(--info)), hsl(var(--primary)))'
                  : status === 'low'
                  ? 'linear-gradient(90deg, hsl(var(--warning)), hsl(var(--amber)))'
                  : 'linear-gradient(90deg, hsl(var(--destructive)), hsl(var(--orange)))',
                opacity: 0.8,
              }}
            />
          )}
        </div>
        {/* Flow direction indicator */}
        <div className="absolute right-0 w-16 h-4 flex items-center justify-center">
          {isFlowing ? (
            <span className="text-xs font-medium text-primary animate-pulse">→ → →</span>
          ) : (
            <span className="text-xs text-muted-foreground">─ ─ ─</span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between mt-4 text-sm">
        <span className="text-muted-foreground">Inlet</span>
        <span className="font-mono text-foreground">{formatFlowRate(flowRate)}</span>
        <span className="text-muted-foreground">Outlet</span>
      </div>
    </div>
  );
}

// Alert Item Component
interface AlertItemProps {
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
  title: string;
  description: string;
  status: 'active' | 'inactive';
}

function AlertItem({ icon: Icon, color, title, description, status }: AlertItemProps) {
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
    <div className={cn('p-4 rounded-lg border', status === 'active' ? 'border-destructive/30 bg-destructive/5' : 'border-border/50')}>
      <div className="flex items-start gap-3">
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', bgMap[color])}>
          <Icon className={cn('w-5 h-5', colorMap[color])} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-foreground">{title}</h4>
            <Badge variant={status === 'active' ? 'danger' : 'success'} size="sm">
              {status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
    </div>
  );
}