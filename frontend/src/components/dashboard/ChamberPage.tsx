'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Box,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Trash2,
  Package,
  Gauge,
  Calendar,
  TrendingUp,
  Download,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber, formatDistance, formatVolume, getChamberStatusColor } from '@/lib/utils';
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
} from 'recharts';

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  danger: 'hsl(var(--destructive))',
  info: 'hsl(var(--info))',
};

export function ChamberPage() {
  const {
    chamberData,
    ultrasonicReading,
    chamberHistory,
    confirmChamberEmptying,
  } = useData();

  const CHAMBER_CAPACITY_L = 25;
  const CHAMBER_HEIGHT_CM = 50;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Waste Collection Chamber</h1>
          <p className="text-muted-foreground mt-1">
            Monitor waste accumulation and manage collection cycles
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RotateCcw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Chamber Visualization */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Box className="w-5 h-5 text-warning" />
            Chamber Status
          </CardTitle>
          <div className="flex items-center gap-3">
            <StatusBadge status={chamberData?.condition || 'unknown'} size="sm" />
            {chamberData?.cleaning_required && (
              <Badge variant="danger" size="sm" dot>CLEANING REQUIRED</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Visual Chamber */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <ChamberVisual
              fillPercentage={chamberData?.fill_percentage || 0}
              capacityLiters={CHAMBER_CAPACITY_L}
              currentVolume={chamberData?.current_volume_liters || 0}
            />
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Fill Level"
              value={chamberData ? `${chamberData.fill_percentage.toFixed(1)}%` : 'N/A'}
              icon={Package}
              color={chamberData && chamberData.fill_percentage > 90 ? 'danger' : 
                     chamberData && chamberData.fill_percentage > 75 ? 'warning' : 'success'}
            />
            <MetricCard
              label="Current Volume"
              value={chamberData ? formatVolume(chamberData.current_volume_liters) : 'N/A'}
              icon={Gauge}
              color="info"
            />
            <MetricCard
              label="Ultrasonic Distance"
              value={ultrasonicReading ? formatDistance(ultrasonicReading.distance_cm) : 'N/A'}
              icon={Package}
              color="warning"
            />
            <MetricCard
              label="Chamber Condition"
              value={chamberData?.condition.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
              icon={AlertTriangle}
              color={chamberData ? getChamberStatusColor(chamberData.condition) : 'info'}
              isStatus
            />
          </div>

          {/* Threshold Indicators */}
          <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
            <h4 className="font-medium text-foreground mb-4">Threshold Status</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ThresholdItem
                label="Normal Operation"
                threshold="< 75%"
                current={chamberData?.fill_percentage || 0}
                status={chamberData && chamberData.fill_percentage < 75 ? 'normal' : 'exceeded'}
                color="success"
              />
              <ThresholdItem
                label="Nearly Full Warning"
                threshold="≥ 75%"
                current={chamberData?.fill_percentage || 0}
                status={chamberData && chamberData.fill_percentage >= 75 ? 'exceeded' : 'normal'}
                color="warning"
              />
              <ThresholdItem
                label="Full - Immediate Action"
                threshold="≥ 90%"
                current={chamberData?.fill_percentage || 0}
                status={chamberData && chamberData.fill_percentage >= 90 ? 'exceeded' : 'normal'}
                color="danger"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Fill History Chart */}
        <Card className="chart-container">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Fill Level History (24h)
            </CardTitle>
            <Badge variant="outline" size="sm">%</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chamberHistory.slice(-144)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chamber Details & Actions */}
        <Card className="chart-container">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-primary" />
              Chamber Details & Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Configuration */}
            <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
              <h4 className="font-medium text-foreground mb-3">Chamber Configuration</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <DetailItem label="Total Capacity" value={`${CHAMBER_CAPACITY_L} L`} />
                <DetailItem label="Chamber Height" value={`${CHAMBER_HEIGHT_CM} cm`} />
                <DetailItem label="Sensor Mount Height" value="55 cm" />
                <DetailItem label="Min Distance (Full)" value="5 cm" />
                <DetailItem label="Nearly Full Threshold" value="75%" />
                <DetailItem label="Full Threshold" value="90%" />
              </div>
            </div>

            {/* Last Maintenance */}
            <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
              <h4 className="font-medium text-foreground mb-3">Maintenance History</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <DetailItem
                  label="Last Emptied"
                  value={chamberData?.last_emptied ? new Date(chamberData.last_emptied).toLocaleDateString() : 'Never'}
                />
                <DetailItem
                  label="Cleaning Required"
                  value={chamberData?.cleaning_required ? 'YES' : 'NO'}
                />
                <DetailItem
                  label="Manual Removal Confirmed"
                  value={chamberData?.manual_removal_confirmed ? 'YES' : 'NO'}
                />
                <DetailItem
                  label="Current Status"
                  value={chamberData?.condition.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-border">
              <h4 className="font-medium text-foreground mb-3">Manual Actions</h4>
              <div className="flex flex-wrap gap-3">
                {chamberData?.cleaning_required && (
                  <Button variant="danger" onClick={() => confirmChamberEmptying()}>
                    <Trash2 className="w-4 h-4" />
                    Confirm Waste Removal
                  </Button>
                )}
                <Button variant="secondary">
                  <CheckCircle className="w-4 h-4" />
                  Mark as Inspected
                </Button>
                <Button variant="outline">
                  <Download className="w-4 h-4" />
                  Export History
                </Button>
                <Button variant="outline">
                  <Calendar className="w-4 h-4" />
                  Schedule Cleaning
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent History */}
      <Card className="chart-container">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Recent Chamber History
          </CardTitle>
          <Badge variant="outline" size="sm">{chamberHistory.length} records</Badge>
        </CardHeader>
        <CardContent>
          {chamberHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="table-header">Timestamp</th>
                    <th className="table-header">Fill Level</th>
                    <th className="table-header">Volume</th>
                    <th className="table-header">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {chamberHistory.slice(0, 30).map((record) => (
                    <tr key={record.id} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="table-cell">{new Date(record.timestamp).toLocaleString()}</td>
                      <td className="table-cell">{record.fill_percentage.toFixed(1)}%</td>
                      <td className="table-cell">{formatVolume(record.volume_liters)}</td>
                      <td className="table-cell">
                        <Badge variant="outline" size="sm">{record.action.replace('_', ' ')}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <Calendar className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No chamber history recorded</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Chamber Visual Component
interface ChamberVisualProps {
  fillPercentage: number;
  capacityLiters: number;
  currentVolume: number;
}

function ChamberVisual({ fillPercentage, capacityLiters, currentVolume }: ChamberVisualProps) {
  const clampedFill = Math.max(0, Math.min(100, fillPercentage));
  
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-foreground">Chamber Fill Visualization</h4>
        <div className="flex items-center gap-4 text-sm">
          <Badge variant={clampedFill > 90 ? 'danger' : clampedFill > 75 ? 'warning' : 'success'} size="sm">
            {clampedFill.toFixed(1)}%
          </Badge>
          <span className="text-muted-foreground">{formatVolume(currentVolume)} / {capacityLiters} L</span>
        </div>
      </div>
      <div className="relative w-full max-w-xs mx-auto">
        <div className="relative h-56 border-2 border-border rounded-t-lg overflow-hidden bg-background">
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
        <div className="absolute -right-14 top-1/2 -translate-y-1/2 text-right w-12 text-xs text-muted-foreground">
          <div className="mb-1">55 cm</div>
          <div className="h-24 border-l border-border/30" />
          <div className="mt-1">5 cm</div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-8 mt-6 text-sm text-muted-foreground">
        <span>Empty: 55 cm</span>
        <span>Full: 5 cm</span>
      </div>
    </div>
  );
}

// Metric Card
interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
  isStatus?: boolean;
}

function MetricCard({ label, value, icon: Icon, color, isStatus }: MetricCardProps) {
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
          <Icon className={cn('w-4 h-4', colorMap[color])} />
        </div>
      </div>
      <span className={cn('text-2xl font-bold', isStatus ? 'text-foreground' : colorMap[color])}>{value}</span>
    </div>
  );
}

// Threshold Item
interface ThresholdItemProps {
  label: string;
  threshold: string;
  current: number;
  status: 'normal' | 'exceeded';
  color: 'success' | 'warning' | 'danger';
}

function ThresholdItem({ label, threshold, current, status, color }: ThresholdItemProps) {
  const colorMap = {
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-destructive',
  };
  const bgMap = {
    success: 'bg-success/10',
    warning: 'bg-warning/10',
    danger: 'bg-destructive/10',
  };

  return (
    <div className={cn('p-4 rounded-lg border', status === 'exceeded' ? `border-${color}/30` : 'border-border/50')}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Badge variant={status === 'exceeded' ? color : 'success'} size="sm">
          {status === 'exceeded' ? 'EXCEEDED' : 'OK'}
        </Badge>
      </div>
      <p className="text-sm font-mono text-foreground">Threshold: {threshold}</p>
      <p className={cn('text-lg font-bold mt-1', colorMap[color])}>Current: {current.toFixed(1)}%</p>
    </div>
  );
}

// Detail Item
interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
      <p className="text-sm font-medium text-foreground font-mono">{value}</p>
    </div>
  );
}