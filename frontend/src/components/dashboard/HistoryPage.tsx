'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  History,
  Download,
  Calendar,
  BarChart3,
  Activity,
  Waves,
  Package,
  Cpu,
  Box,
  AlertTriangle,
  Filter,
  CheckCircle,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber, formatFlowRate, formatVolume, formatDistance, formatRelativeTime } from '@/lib/utils';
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
} from 'recharts';

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  danger: 'hsl(var(--destructive))',
  info: 'hsl(var(--info))',
};

export function HistoryPage() {
  const {
    flowHistory,
    ultrasonicHistory,
    aiDetectionHistory,
    overloadingIncidents,
    mechanicalHistory,
    chamberHistory,
  } = useData();

  const [activeTab, setActiveTab] = useState<'flow' | 'ultrasonic' | 'ai' | 'overloading' | 'mechanical' | 'chamber'>('flow');
  const [dateRange, setDateRange] = useState<'24h' | '7d' | '30d' | 'all'>('24h');

  const tabs = [
    { id: 'flow', label: 'Flow Rate', icon: Waves, color: 'info' },
    { id: 'ultrasonic', label: 'Ultrasonic', icon: Activity, color: 'warning' },
    { id: 'ai', label: 'AI Detections', icon: Package, color: 'primary' },
    { id: 'overloading', label: 'Overloading', icon: AlertTriangle, color: 'danger' },
    { id: 'mechanical', label: 'Mechanical', icon: Cpu, color: 'success' },
    { id: 'chamber', label: 'Chamber', icon: Box, color: 'warning' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">History & Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Historical data visualization and trend analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={dateRange}
            onValueChange={setDateRange}
            options={[
              { value: '24h', label: 'Last 24 Hours' },
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
              { value: 'all', label: 'All Time' },
            ]}
            className="w-44"
          />
          <Button variant="secondary" size="sm">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Chart Area */}
      <Card className="chart-container">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {tabs.find(t => t.id === activeTab)?.icon && (
              <tabs.find(t => t.id === activeTab)!.icon className="w-5 h-5 text-primary" />
            )}
            {tabs.find(t => t.id === activeTab)?.label} History
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm">{getDataPointCount()} points</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            {renderChart()}
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {renderSummaryStats()}
      </div>

      {/* Data Table */}
      <Card className="chart-container">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-primary" />
            Data Table
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {renderDataTable()}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  function getDataPointCount(): number {
    switch (activeTab) {
      case 'flow': return flowHistory.length;
      case 'ultrasonic': return ultrasonicHistory.length;
      case 'ai': return aiDetectionHistory.length;
      case 'overloading': return overloadingIncidents.length;
      case 'mechanical': return mechanicalHistory.length;
      case 'chamber': return chamberHistory.length;
      default: return 0;
    }
  }

  function renderChart() {
    switch (activeTab) {
      case 'flow':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={flowHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="flowHistGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.info} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.info} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v) => formatFlowRate(v)} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [formatFlowRate(v), 'Flow Rate']} />
              <Area type="monotone" dataKey="flow_rate_lpm" stroke={COLORS.info} fillOpacity={1} fill="url(#flowHistGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'ultrasonic':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={ultrasonicHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="ultraHistGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [`${v.toFixed(1)}%`, 'Fill Level']} />
              <Area type="monotone" dataKey="fill_percentage" stroke={COLORS.warning} fillOpacity={1} fill="url(#ultraHistGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'ai':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={aiDetectionHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
              <YAxis type="category" dataKey="accumulation_level" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={100} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              <Bar dataKey="detection_count" fill={COLORS.primary} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'overloading':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={overloadingIncidents.map((i, idx) => ({ ...i, index: idx }))} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
              <YAxis type="category" dataKey="timestamp" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} width={120} tickFormatter={(v) => new Date(v).toLocaleDateString()} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              <Bar dataKey="duration_seconds" fill={COLORS.danger} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'mechanical':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mechanicalHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="duration_ms" stroke={COLORS.success} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'chamber':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chamberHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="chamberHistGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.warning} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.warning} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => [`${v.toFixed(1)}%`, 'Fill Level']} />
              <Area type="monotone" dataKey="fill_percentage" stroke={COLORS.warning} fillOpacity={1} fill="url(#chamberHistGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  }

  function renderSummaryStats() {
    switch (activeTab) {
      case 'flow': {
        const rates = flowHistory.map(d => d.flow_rate_lpm);
        const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
        const max = Math.max(...rates);
        const min = Math.min(...rates);
        const total = flowHistory[flowHistory.length - 1]?.total_volume_l || 0;
        return [
          { label: 'Avg Flow Rate', value: formatFlowRate(avg), icon: Waves, color: 'info' },
          { label: 'Max Flow Rate', value: formatFlowRate(max), icon: TrendingUp, color: 'success' },
          { label: 'Min Flow Rate', value: formatFlowRate(min), icon: TrendingUp, color: 'warning' },
          { label: 'Total Volume', value: formatVolume(total), icon: BarChart3, color: 'primary' },
        ];
      }
      case 'ultrasonic': {
        const fills = ultrasonicHistory.map(d => d.fill_percentage);
        const avg = fills.reduce((a, b) => a + b, 0) / fills.length;
        const max = Math.max(...fills);
        const min = Math.min(...fills);
        return [
          { label: 'Avg Fill Level', value: `${avg.toFixed(1)}%`, icon: Activity, color: 'warning' },
          { label: 'Max Fill Level', value: `${max.toFixed(1)}%`, icon: TrendingUp, color: 'danger' },
          { label: 'Min Fill Level', value: `${min.toFixed(1)}%`, icon: TrendingUp, color: 'success' },
          { label: 'Readings Count', value: formatNumber(fills.length), icon: BarChart3, color: 'primary' },
        ];
      }
      case 'ai': {
        const total = aiDetectionHistory.length;
        const detections = aiDetectionHistory.reduce((a, b) => a + b.detection_count, 0);
        const avgConf = aiDetectionHistory.reduce((a, b) => a + b.max_confidence, 0) / total;
        const overloads = aiDetectionHistory.filter(d => d.accumulation_level === 'overloading').length;
        return [
          { label: 'Total Scans', value: formatNumber(total), icon: Package, color: 'primary' },
          { label: 'Total Detections', value: formatNumber(detections), icon: Activity, color: 'info' },
          { label: 'Avg Confidence', value: `${(avgConf * 100).toFixed(1)}%`, icon: BarChart3, color: 'success' },
          { label: 'Overloading Events', value: formatNumber(overloads), icon: AlertTriangle, color: 'danger' },
        ];
      }
      case 'overloading': {
        const total = overloadingIncidents.length;
        const resolved = overloadingIncidents.filter(i => i.resolved).length;
        const avgDuration = overloadingIncidents.reduce((a, b) => a + b.duration_seconds, 0) / total;
        return [
          { label: 'Total Incidents', value: formatNumber(total), icon: AlertTriangle, color: 'danger' },
          { label: 'Resolved', value: formatNumber(resolved), icon: CheckCircle, color: 'success' },
          { label: 'Avg Duration', value: `${Math.floor(avgDuration / 60)}m`, icon: Calendar, color: 'info' },
          { label: 'Active', value: formatNumber(total - resolved), icon: AlertTriangle, color: 'warning' },
        ];
      }
      case 'mechanical': {
        const total = mechanicalHistory.length;
        const completed = mechanicalHistory.filter(m => m.status === 'completed').length;
        const failed = mechanicalHistory.filter(m => m.status === 'failed').length;
        const avgDuration = mechanicalHistory.reduce((a, b) => a + b.duration_ms, 0) / total;
        return [
          { label: 'Total Operations', value: formatNumber(total), icon: Cpu, color: 'primary' },
          { label: 'Completed', value: formatNumber(completed), icon: CheckCircle, color: 'success' },
          { label: 'Failed', value: formatNumber(failed), icon: AlertTriangle, color: 'danger' },
          { label: 'Avg Duration', value: `${Math.floor(avgDuration)}ms`, icon: Calendar, color: 'info' },
        ];
      }
      case 'chamber': {
        const fills = chamberHistory.map(d => d.fill_percentage);
        const avg = fills.reduce((a, b) => a + b, 0) / fills.length;
        const max = Math.max(...fills);
        const emptied = chamberHistory.filter(c => c.action === 'emptied').length;
        return [
          { label: 'Avg Fill Level', value: `${avg.toFixed(1)}%`, icon: Box, color: 'warning' },
          { label: 'Max Fill Level', value: `${max.toFixed(1)}%`, icon: TrendingUp, color: 'danger' },
          { label: 'Emptying Events', value: formatNumber(emptied), icon: Trash2, color: 'success' },
          { label: 'Records', value: formatNumber(fills.length), icon: BarChart3, color: 'primary' },
        ];
      }
      default:
        return [];
    }
  }

  function renderDataTable() {
    switch (activeTab) {
      case 'flow':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Flow Rate</th>
                <th className="table-header">Total Volume</th>
              </tr>
            </thead>
            <tbody>
              {flowHistory.slice(-50).reverse().map((d) => (
                <tr key={d.timestamp} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">{formatFlowRate(d.flow_rate_lpm)}</td>
                  <td className="table-cell">{formatVolume(d.total_volume_l)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'ultrasonic':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Distance</th>
                <th className="table-header">Fill %</th>
              </tr>
            </thead>
            <tbody>
              {ultrasonicHistory.slice(-50).reverse().map((d) => (
                <tr key={d.timestamp} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">{formatDistance(d.distance_cm)}</td>
                  <td className="table-cell">{d.fill_percentage.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'ai':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Level</th>
                <th className="table-header">Detections</th>
                <th className="table-header">Max Confidence</th>
              </tr>
            </thead>
            <tbody>
              {aiDetectionHistory.slice(-50).reverse().map((d) => (
                <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">
                    <Badge variant={d.accumulation_level === 'overloading' ? 'danger' : d.accumulation_level === 'high' ? 'warning' : d.accumulation_level === 'moderate' ? 'info' : 'success'} size="sm">
                      {d.accumulation_level.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="table-cell">{d.detection_count}</td>
                  <td className="table-cell">{(d.max_confidence * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'overloading':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Duration</th>
                <th className="table-header">Max Level</th>
                <th className="table-header">Min Flow</th>
                <th className="table-header">Status</th>
              </tr>
            </thead>
            <tbody>
              {overloadingIncidents.slice(-50).reverse().map((d) => (
                <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">{Math.floor(d.duration_seconds / 60)}m {d.duration_seconds % 60}s</td>
                  <td className="table-cell">
                    <Badge variant={d.max_accumulation_level === 'overloading' ? 'danger' : 'warning'} size="sm">
                      {d.max_accumulation_level.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="table-cell">{formatFlowRate(d.min_flow_rate)}</td>
                  <td className="table-cell">
                    <Badge variant={d.resolved ? 'success' : 'warning'} size="sm">
                      {d.resolved ? 'RESOLVED' : 'ACTIVE'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'mechanical':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Component</th>
                <th className="table-header">Type</th>
                <th className="table-header">Status</th>
                <th className="table-header">Duration</th>
              </tr>
            </thead>
            <tbody>
              {mechanicalHistory.slice(-50).reverse().map((d) => (
                <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">{d.component_id}</td>
                  <td className="table-cell">{d.operation_type.replace('_', ' ')}</td>
                  <td className="table-cell">
                    <Badge variant={d.status === 'completed' ? 'success' : 'danger'} size="sm">
                      {d.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="table-cell">{d.duration_ms}ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'chamber':
        return (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="table-header">Timestamp</th>
                <th className="table-header">Fill %</th>
                <th className="table-header">Volume</th>
                <th className="table-header">Action</th>
              </tr>
            </thead>
            <tbody>
              {chamberHistory.slice(-50).reverse().map((d) => (
                <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/30">
                  <td className="table-cell">{formatRelativeTime(d.timestamp)}</td>
                  <td className="table-cell">{d.fill_percentage.toFixed(1)}%</td>
                  <td className="table-cell">{formatVolume(d.volume_liters)}</td>
                  <td className="table-cell">
                    <Badge variant="outline" size="sm">{d.action.replace('_', ' ')}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        );
      default:
        return null;
    }
  }
}
}