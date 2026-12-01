'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
// Select component replaced with native select
import {
  AlertTriangle,
  Bell,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  Calendar,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RotateCcw,
  Hash,
  Box,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatRelativeTime } from '@/lib/utils';

export function AlertsPage() {
  const {
    alerts,
    acknowledgeAlert,
    resolveAlert,
  } = useData();

  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  const filteredAlerts = alerts.filter((alert) => {
    if (filterSeverity !== 'all' && alert.severity !== filterSeverity) return false;
    if (filterStatus !== 'all' && alert.status !== filterStatus) return false;
    if (searchQuery && !alert.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !alert.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: alerts.length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    warning: alerts.filter(a => a.severity === 'warning').length,
    info: alerts.filter(a => a.severity === 'info').length,
    active: alerts.filter(a => a.status === 'active').length,
    acknowledged: alerts.filter(a => a.status === 'acknowledged').length,
    resolved: alerts.filter(a => a.status === 'resolved').length,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alerts & Notifications</h1>
          <p className="text-muted-foreground mt-1">
            Centralized alert management for all system components
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RotateCcw className="w-4 h-4" />
            Refresh
          </Button>
          <Button variant="secondary" size="sm">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
        <StatCard label="Total Alerts" value={stats.total} icon={Bell} color="primary" />
        <StatCard label="Critical" value={stats.critical} icon={AlertTriangle} color="danger" />
        <StatCard label="Warning" value={stats.warning} icon={AlertTriangle} color="warning" />
        <StatCard label="Info" value={stats.info} icon={AlertTriangle} color="info" />
        <StatCard label="Active" value={stats.active} icon={AlertTriangle} color="danger" />
        <StatCard label="Acknowledged" value={stats.acknowledged} icon={Eye} color="warning" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle} color="success" />
      </div>

      {/* Filters */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-primary" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-xs"
              />
            </div>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as any)}
              className="input-field w-40"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input-field w-40"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <Card className="chart-container">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Alert History ({filteredAlerts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAlerts.length > 0 ? (
            <div className="space-y-3">
              {filteredAlerts.map((alert) => (
                <AlertRow
                  key={alert.id}
                  alert={alert}
                  isExpanded={expandedAlert === alert.id}
                  onToggle={() => setExpandedAlert(expandedAlert === alert.id ? null : alert.id)}
                  onAcknowledge={() => acknowledgeAlert(alert.id)}
                  onResolve={() => resolveAlert(alert.id)}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No alerts match the current filters</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Stat Card
interface StatCardProps {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
}

function StatCard({ label, value, icon: Icon, color }: StatCardProps) {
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
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className={cn('text-3xl font-bold', colorMap[color])}>{value}</p>
          </div>
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', bgMap[color])}>
            <Icon className={cn('w-5 h-5', colorMap[color])} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Alert Row Component
interface AlertRowProps {
  alert: {
    id: string;
    title: string;
    description: string;
    severity: 'info' | 'warning' | 'critical';
    source_component: string;
    source_id: string;
    timestamp: string;
    status: 'active' | 'acknowledged' | 'resolved';
    acknowledged_by: string | null;
    acknowledged_at: string | null;
    resolved_by: string | null;
    resolved_at: string | null;
    metadata: Record<string, unknown>;
    is_demo: boolean;
  };
  isExpanded: boolean;
  onToggle: () => void;
  onAcknowledge: () => void;
  onResolve: () => void;
}

function AlertRow({ alert, isExpanded, onToggle, onAcknowledge, onResolve }: AlertRowProps) {
  const severityColors = {
    critical: 'bg-destructive/10 border-destructive/30',
    warning: 'bg-warning/10 border-warning/30',
    info: 'bg-info/10 border-info/30',
  };

  const severityBadgeColors = {
    critical: 'danger',
    warning: 'warning',
    info: 'info',
  } as const;

  const statusColors = {
    active: 'bg-destructive/10 border-destructive/30',
    acknowledged: 'bg-warning/10 border-warning/30',
    resolved: 'bg-success/10 border-success/30',
  };

  const statusBadgeColors = {
    active: 'danger',
    acknowledged: 'warning',
    resolved: 'success',
  } as const;

  return (
    <div className={cn('rounded-lg border p-4 transition-all', severityColors[alert.severity])}>
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="font-medium text-foreground">{alert.title}</h4>
            <Badge variant={severityBadgeColors[alert.severity]} size="sm">{alert.severity.toUpperCase()}</Badge>
            <Badge variant={statusBadgeColors[alert.status]} size="sm">{alert.status.toUpperCase()}</Badge>
            {alert.is_demo && <Badge variant="info" size="sm">DEMO</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">{alert.description}</p>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatRelativeTime(alert.timestamp)}
            </span>
            <span className="flex items-center gap-1">
              <Box className="w-3 h-3" />
              {alert.source_component}
            </span>
            <span className="flex items-center gap-1">
              <Hash className="w-3 h-3" />
              {alert.source_id}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-secondary/50 text-muted-foreground transition-colors"
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          <div className="flex flex-col gap-1">
            {alert.status === 'active' && (
              <Button variant="secondary" size="sm" onClick={onAcknowledge}>
                <Eye className="w-3 h-3" />
                Acknowledge
              </Button>
            )}
            {(alert.status === 'active' || alert.status === 'acknowledged') && (
              <Button variant="primary" size="sm" onClick={onResolve}>
                <CheckCircle className="w-3 h-3" />
                Resolve
              </Button>
            )}
            {alert.status === 'resolved' && (
              <Badge variant="success" size="sm">RESOLVED</Badge>
            )}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-border/50 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Acknowledged By</p>
              <p className="font-medium">{alert.acknowledged_by || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Acknowledged At</p>
              <p className="font-medium">{alert.acknowledged_at ? new Date(alert.acknowledged_at).toLocaleString() : 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Resolved By</p>
              <p className="font-medium">{alert.resolved_by || 'N/A'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Resolved At</p>
              <p className="font-medium">{alert.resolved_at ? new Date(alert.resolved_at).toLocaleString() : 'N/A'}</p>
            </div>
          </div>
          {Object.keys(alert.metadata).length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Metadata</p>
              <pre className="text-xs bg-background p-3 rounded-lg border border-border overflow-x-auto">
                {JSON.stringify(alert.metadata, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}