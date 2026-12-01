'use client';

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Waves,
  Droplets,
  Activity,
  Gauge,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  TrendingUp,
  RotateCcw,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatFlowRate, formatVolume, formatNumber, formatTimestamp } from '@/lib/utils';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

const COLORS = {
  info: 'hsl(var(--info))',
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  danger: 'hsl(var(--destructive))',
};

export function WaterFlowPage() {
  const {
    flowReading,
    flowHistory,
    wasteAccumulationEvent,
    settings,
    simulateFlowReading,
  } = useData();

  const lowThreshold = settings?.thresholds?.flow_low_threshold ?? 2.0;
  const zeroThreshold = settings?.thresholds?.flow_zero_threshold ?? 0.1;

  const stats = useMemo(() => {
    const recent = flowHistory.slice(-48);
    if (recent.length === 0) {
      return { avg: 0, min: 0, max: 0 };
    }
    const rates = recent.map((item) => item.flow_rate_lpm);
    const sum = rates.reduce((acc, v) => acc + v, 0);
    return {
      avg: sum / rates.length,
      min: Math.min(...rates),
      max: Math.max(...rates),
    };
  }, [flowHistory]);

  const flowStatus = flowReading?.flow_status ?? 'normal';
  const currentRate = flowReading?.flow_rate_lpm ?? 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Water Flow Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Real-time drainage flow rate, cumulative volume, and blockage drop detection
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={flowReading?.sensor_status || 'offline'} size="sm" />
          <Button variant="secondary" size="sm" onClick={simulateFlowReading}>
            <RotateCcw className="w-4 h-4" />
            Simulate Flow Reading
          </Button>
        </div>
      </div>

      {/* Key Flow Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Flow Rate</span>
              <Waves className="w-5 h-5 text-info" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-foreground">
                {flowReading ? formatFlowRate(currentRate) : 'N/A'}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge
                variant={
                  flowStatus === 'normal'
                    ? 'success'
                    : flowStatus === 'low'
                      ? 'warning'
                      : 'danger'
                }
                size="sm"
                dot
              >
                {flowStatus.toUpperCase()}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Low threshold: {formatFlowRate(lowThreshold)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Cumulative Volume</span>
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold font-mono text-foreground">
                {flowReading ? formatVolume(flowReading.total_volume_l) : 'N/A'}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Pulse count: {flowReading ? formatNumber(flowReading.pulse_count, 0) : '0'} pulses
            </p>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average / Range (Recent)</span>
              <Gauge className="w-5 h-5 text-success" />
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold font-mono text-foreground">
                {formatFlowRate(stats.avg)}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <TrendingDown className="w-3 h-3 text-warning" />
                Min: {formatFlowRate(stats.min)}
              </span>
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-success" />
                Max: {formatFlowRate(stats.max)}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Flow Drop Analysis</span>
              {wasteAccumulationEvent && wasteAccumulationEvent.flow_change_percent < -20 ? (
                <AlertTriangle className="w-5 h-5 text-warning" />
              ) : (
                <CheckCircle className="w-5 h-5 text-success" />
              )}
            </div>
            <div className="mt-2">
              <span className="text-3xl font-bold font-mono text-foreground">
                {wasteAccumulationEvent
                  ? `${wasteAccumulationEvent.flow_change_percent > 0 ? '+' : ''}${wasteAccumulationEvent.flow_change_percent.toFixed(1)}%`
                  : '0.0%'}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Blockage risk: {wasteAccumulationEvent?.blockage_risk?.toUpperCase() || 'NONE'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Flow Rate Trend Chart */}
      <Card className="chart-container">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-info" />
            Water Flow Rate History (24h)
          </CardTitle>
          <Badge variant="outline" size="sm">YF-S201 Flow Sensor</Badge>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowHistory.slice(-144)} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="waterFlowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.info} stopOpacity={0.35} />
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
                  tickFormatter={(value) => `${value} L/m`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelFormatter={(value) => formatTimestamp(value)}
                  formatter={(value: number) => [formatFlowRate(value), 'Flow Rate']}
                />
                <ReferenceLine
                  y={lowThreshold}
                  stroke={COLORS.warning}
                  strokeDasharray="4 4"
                  label={{ value: 'Low Flow', fill: COLORS.warning, fontSize: 11 }}
                />
                <ReferenceLine
                  y={zeroThreshold}
                  stroke={COLORS.danger}
                  strokeDasharray="4 4"
                />
                <Area
                  type="monotone"
                  dataKey="flow_rate_lpm"
                  stroke={COLORS.info}
                  fillOpacity={1}
                  fill="url(#waterFlowGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Cumulative Volume + Sensor Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="chart-container lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-primary" />
              Cumulative Water Volume (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={flowHistory.slice(-144)} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    tickFormatter={(value) => `${value} L`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelFormatter={(value) => formatTimestamp(value)}
                    formatter={(value: number) => [formatVolume(value), 'Total Volume']}
                  />
                  <Line
                    type="monotone"
                    dataKey="total_volume_l"
                    stroke={COLORS.primary}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="metric-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-info" />
              Flow Sensor Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Sensor Model</span>
              <span className="font-mono text-foreground">YF-S201 Hall Effect</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Conversion Factor</span>
              <span className="font-mono text-foreground">
                {flowReading?.conversion_factor ?? 450} pulses/L
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Low Flow Alert</span>
              <span className="font-mono text-warning">&lt; {formatFlowRate(lowThreshold)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Zero Flow Alert</span>
              <span className="font-mono text-destructive">&lt; {formatFlowRate(zeroThreshold)}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Last Updated</span>
              <span className="font-mono text-foreground">
                {flowReading ? new Date(flowReading.timestamp).toLocaleTimeString() : 'N/A'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
