'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Package,
  Waves,
  Zap,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  Eye,
  BarChart3,
  Settings,
  Minus,
  XCircle,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber, formatFlowRate, getAccumulationLevelColor, getAccumulationLevelBg } from '@/lib/utils';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  danger: 'hsl(var(--destructive))',
  info: 'hsl(var(--info))',
  normal: 'hsl(var(--success))',
  moderate: 'hsl(var(--info))',
  high: 'hsl(var(--warning))',
  overloading: 'hsl(var(--destructive))',
};

export function WasteAccumulationPage() {
  const {
    wasteAccumulationEvent,
    overloadingDetection,
    aiDetection,
    flowReading,
    ultrasonicReading,
    aiDetectionHistory,
    overloadingIncidents,
    flowHistory,
  } = useData();

  const currentFlow = flowReading?.flow_rate_lpm || 0;
  const previousFlow = flowHistory[flowHistory.length - 2]?.flow_rate_lpm || currentFlow;
  const flowChange = previousFlow > 0 ? ((currentFlow - previousFlow) / previousFlow) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Waste Accumulation Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Intelligent overloading detection combining AI vision and flow analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" size="sm" className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            Real-time Analysis
          </Badge>
        </div>
      </div>

      {/* Overall Status Card */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-destructive" />
            Overloading Detection Status
          </CardTitle>
          <div className="flex items-center gap-3">
            <Badge 
              variant={overloadingDetection ? 'danger' : wasteAccumulationEvent?.blockage_risk === 'confirmed' ? 'danger' : 
                     wasteAccumulationEvent?.blockage_risk === 'high' ? 'warning' : 'success'}
              size="md"
              className="flex items-center gap-1"
            >
              {overloadingDetection ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  OVERLOADING CONFIRMED
                </>
              ) : wasteAccumulationEvent?.blockage_risk === 'confirmed' ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  BLOCKAGE CONFIRMED
                </>
              ) : wasteAccumulationEvent?.blockage_risk === 'high' ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  HIGH RISK
                </>
              ) : wasteAccumulationEvent?.blockage_risk === 'medium' ? (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  MEDIUM RISK
                </>
              ) : (
                <>
                  <CheckCircle className="w-3 h-3" />
                  NORMAL
                </>
              )}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {overloadingDetection && (
            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-destructive" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-destructive">OVERLOADING DETECTED</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {overloadingDetection.detected_categories.join(', ')} • 
                    Confidence: {(overloadingDetection.max_confidence * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Detected: {new Date(overloadingDetection.timestamp).toLocaleString()} • 
                    Flow at detection: {formatFlowRate(overloadingDetection.flow_rate_at_detection)}
                  </p>
                </div>
                <Badge variant="danger" size="sm">IMMEDIATE ACTION REQUIRED</Badge>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatusMetric
              label="AI Accumulation Level"
              value={aiDetection?.accumulation_level?.toUpperCase() || 'UNKNOWN'}
              icon={Package}
              color={aiDetection?.accumulation_level === 'overloading' ? 'danger' : 
                     aiDetection?.accumulation_level === 'high' ? 'warning' :
                     aiDetection?.accumulation_level === 'moderate' ? 'info' : 'success'}
              badgeClass={getAccumulationLevelBg(aiDetection?.accumulation_level || 'normal')}
            />
            <StatusMetric
              label="Current Flow Rate"
              value={formatFlowRate(currentFlow)}
              icon={Waves}
              color={currentFlow < 1 ? 'danger' : currentFlow < 3 ? 'warning' : 'success'}
            />
            <StatusMetric
              label="Flow Change (5min)"
              value={`${flowChange >= 0 ? '+' : ''}${flowChange.toFixed(1)}%`}
              icon={flowChange < -20 ? TrendingDown : flowChange > 5 ? TrendingUp : Minus}
              color={flowChange < -20 ? 'danger' : flowChange < -10 ? 'warning' : 'success'}
            />
            <StatusMetric
              label="Blockage Risk"
              value={wasteAccumulationEvent?.blockage_risk?.toUpperCase() || 'NONE'}
              icon={AlertTriangle}
              color={wasteAccumulationEvent?.blockage_risk === 'confirmed' ? 'danger' :
                     wasteAccumulationEvent?.blockage_risk === 'high' ? 'danger' :
                     wasteAccumulationEvent?.blockage_risk === 'medium' ? 'warning' : 'success'}
            />
          </div>

          {wasteAccumulationEvent && (
            <div className="mt-6 p-4 rounded-lg bg-secondary/50 border border-border">
              <h4 className="font-medium text-foreground mb-3">Analysis Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">AI Detection ID</span>
                  <p className="font-mono text-foreground">{wasteAccumulationEvent.ai_detection_id || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Previous Flow Rate</span>
                  <p className="font-mono text-foreground">{formatFlowRate(wasteAccumulationEvent.previous_flow_rate)}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Sensor Validation</span>
                  <Badge variant={wasteAccumulationEvent.sensor_validation ? 'success' : 'danger'} size="sm">
                    {wasteAccumulationEvent.sensor_validation ? 'VALIDATED' : 'FAILED'}
                  </Badge>
                </div>
                <div>
                  <span className="text-muted-foreground">Persistence Check</span>
                  <Badge variant={wasteAccumulationEvent.persistence_check ? 'success' : 'warning'} size="sm">
                    {wasteAccumulationEvent.persistence_check ? 'PASSED' : 'PENDING'}
                  </Badge>
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <span className="text-muted-foreground">Recommended Action</span>
                  <p className="font-medium text-foreground mt-1">{wasteAccumulationEvent.recommended_action}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Flow vs Accumulation Correlation */}
        <Card className="chart-container">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Flow Rate vs Accumulation Level (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={aiDetectionHistory.slice(-24).map((d, i) => ({
                  ...d,
                  flow_rate: flowHistory[flowHistory.length - 24 + i]?.flow_rate_lpm || 0,
                }))} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    interval="preserveStartEnd"
                  />
                  <YAxis yAxisId="left" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} domain={[0, 30]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === 'Flow Rate') return [formatFlowRate(value), name];
                      if (name === 'Accumulation') return [`${value.toFixed(1)}%`, name];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="detection_count"
                    fill={COLORS.primary}
                    radius={[4, 4, 0, 0]}
                    name="Detections"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="flow_rate"
                    stroke={COLORS.info}
                    strokeWidth={2}
                    dot={false}
                    name="Flow Rate (L/min)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Accumulation Level Distribution */}
        <Card className="chart-container">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-warning" />
              Accumulation Level Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { level: 'Normal', count: aiDetectionHistory.filter(d => d.accumulation_level === 'normal').length, color: COLORS.normal },
                    { level: 'Moderate', count: aiDetectionHistory.filter(d => d.accumulation_level === 'moderate').length, color: COLORS.moderate },
                    { level: 'High', count: aiDetectionHistory.filter(d => d.accumulation_level === 'high').length, color: COLORS.high },
                    { level: 'Overloading', count: aiDetectionHistory.filter(d => d.accumulation_level === 'overloading').length, color: COLORS.overloading },
                  ]}
                  layout="vertical"
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                  <YAxis type="category" dataKey="level" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={80} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    <Cell fill={((props: { payload: { payload?: { color?: string } }[] }) => props.payload[0]?.payload?.color || COLORS.primary) as any} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              {[
                { level: 'Normal', color: COLORS.normal },
                { level: 'Moderate', color: COLORS.moderate },
                { level: 'High', color: COLORS.high },
                { level: 'Overloading', color: COLORS.overloading },
              ].map(({ level, color }) => (
                <div key={level} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: color }} />
                  <span className="text-sm text-muted-foreground">{level}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overloading Incidents History */}
      <Card className="chart-container">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Overloading Incidents History
          </CardTitle>
          <Badge variant="outline" size="sm">{overloadingIncidents.length} total incidents</Badge>
        </CardHeader>
        <CardContent>
          {overloadingIncidents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="table-header">Timestamp</th>
                    <th className="table-header">Duration</th>
                    <th className="table-header">Max Level</th>
                    <th className="table-header">Min Flow</th>
                    <th className="table-header">Trigger</th>
                    <th className="table-header">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overloadingIncidents.slice(0, 20).map((incident) => (
                    <tr key={incident.id} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="table-cell">
                        {new Date(incident.timestamp).toLocaleString()}
                      </td>
                      <td className="table-cell">
                        {Math.floor(incident.duration_seconds / 60)}m {incident.duration_seconds % 60}s
                      </td>
                      <td className="table-cell">
                        <Badge 
                          variant={incident.max_accumulation_level === 'overloading' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {incident.max_accumulation_level.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="table-cell">{formatFlowRate(incident.min_flow_rate)}</td>
                      <td className="table-cell">
                        <Badge variant="outline" size="sm">{incident.trigger_type.replace('_', ' ')}</Badge>
                      </td>
                      <td className="table-cell">
                        <Badge variant={incident.resolved ? 'success' : 'warning'} size="sm">
                          {incident.resolved ? 'RESOLVED' : 'ACTIVE'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 text-success" />
              <p className="text-sm">No overloading incidents recorded</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detection Criteria Configuration */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Detection Criteria Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ConfigItem
              label="AI Confidence Threshold"
              value="0.50"
              description="Minimum confidence for valid detection"
              icon={Eye}
            />
            <ConfigItem
              label="Accumulation Moderate"
              value="0.50"
              description="AI confidence threshold for moderate level"
              icon={Package}
            />
            <ConfigItem
              label="Accumulation High"
              value="0.70"
              description="AI confidence threshold for high level"
              icon={Zap}
            />
            <ConfigItem
              label="Accumulation Overloading"
              value="0.85"
              description="AI confidence threshold for overloading"
              icon={AlertTriangle}
            />
            <ConfigItem
              label="Flow Change Alert"
              value="30%"
              description="Percentage drop to trigger flow alert"
              icon={TrendingDown}
            />
            <ConfigItem
              label="Persistence Check Count"
              value="3"
              description="Consecutive readings required for confirmation"
              icon={Activity}
            />
            <ConfigItem
              label="Low Flow Threshold"
              value="2 L/min"
              description="Minimum flow rate before warning"
              icon={Waves}
            />
            <ConfigItem
              label="Zero Flow Threshold"
              value="0.1 L/min"
              description="Threshold for zero flow detection"
              icon={XCircle}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Status Metric Component
interface StatusMetricProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
  badgeClass?: string;
}

function StatusMetric({ label, value, icon: Icon, color, badgeClass }: StatusMetricProps) {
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
      <div className="flex items-baseline justify-between">
        {badgeClass ? (
          <Badge className={cn(badgeClass, 'text-sm')} variant="outline">
            {value}
          </Badge>
        ) : (
          <span className={cn('text-2xl font-bold', colorMap[color])}>{value}</span>
        )}
      </div>
    </div>
  );
}

// Config Item Component
interface ConfigItemProps {
  label: string;
  value: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

function ConfigItem({ label, value, description, icon: Icon }: ConfigItemProps) {
  return (
    <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
          <p className="text-lg font-bold text-foreground font-mono">{value}</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground ml-10">{description}</p>
    </div>
  );
}