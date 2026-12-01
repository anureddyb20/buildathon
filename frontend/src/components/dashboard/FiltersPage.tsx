'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Filter,
  Wrench,
  Calendar,
  AlertTriangle,
  CheckCircle,
  RotateCcw,
  Trash2,
  Droplets,
  Gauge,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber } from '@/lib/utils';

export function FiltersPage() {
  const {
    primaryFilter,
    secondaryFilter,
  } = useData();

  const filterStages = [
    {
      id: 'primary',
      name: 'Primary Filter',
      description: 'First stage filtration - captures large debris and solids',
      icon: Filter,
      data: primaryFilter,
      color: 'blue',
    },
    {
      id: 'secondary',
      name: 'Secondary Filter',
      description: 'Second stage filtration - captures fine particles and sediment',
      icon: Filter,
      data: secondaryFilter,
      color: 'green',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Filter Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Two-stage filtration system status and maintenance tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RotateCcw className="w-4 h-4" />
            Refresh Status
          </Button>
        </div>
      </div>

      {/* Filter Stages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filterStages.map((stage) => (
          <FilterStageCard key={stage.id} stage={stage} />
        ))}
      </div>

      {/* Maintenance Schedule */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Maintenance Schedule
          </CardTitle>
          <Badge variant="outline" size="sm">Next 30 Days</Badge>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filterStages.map((stage) => {
              const data = stage.data;
              if (!data) return null;
              return (
                <MaintenanceItem
                  key={stage.id}
                  filterName={stage.name}
                  lastInspection={data.last_inspection}
                  lastCleaning={data.last_cleaning}
                  nextDue={data.next_maintenance_due}
                  status={data.status}
                  accumulation={data.accumulation_level}
                />
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Filter Configuration */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="w-5 h-5 text-primary" />
            Filter Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ConfigItem
              label="Inspection Interval"
              value="7 days"
              description="Automatic inspection reminder"
              icon={Calendar}
            />
            <ConfigItem
              label="Cleaning Threshold"
              value="80%"
              description="Accumulation level requiring cleaning"
              icon={AlertTriangle}
            />
            <ConfigItem
              label="Warning Threshold"
              value="60%"
              description="Accumulation level for inspection"
              icon={AlertTriangle}
            />
            <ConfigItem
              label="Pressure Monitoring"
              value="Not Available"
              description="No pressure sensors installed"
              icon={Gauge}
            />
          </div>
        </CardContent>
      </Card>

      {/* Manual Actions */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            Manual Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary">
              <CheckCircle className="w-4 h-4" />
              Mark Primary as Inspected
            </Button>
            <Button variant="secondary">
              <CheckCircle className="w-4 h-4" />
              Mark Secondary as Inspected
            </Button>
            <Button variant="secondary">
              <Trash2 className="w-4 h-4" />
              Mark Primary as Cleaned
            </Button>
            <Button variant="secondary">
              <Trash2 className="w-4 h-4" />
              Mark Secondary as Cleaned
            </Button>
            <Button variant="outline">
              <RotateCcw className="w-4 h-4" />
              Reset Accumulation Counters
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Filter Stage Card Component
interface FilterStageCardProps {
  stage: {
    id: string;
    name: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    data: {
      filter_id: 'primary' | 'secondary';
      status: string;
      accumulation_level: number;
      last_inspection: string | null;
      last_cleaning: string | null;
      next_maintenance_due: string | null;
      pressure_drop: number | null;
      is_demo: boolean;
    } | null;
    color: string;
  };
}

function FilterStageCard({ stage }: FilterStageCardProps) {
  const { name, description, icon: Icon, data, color } = stage;
  const status = data?.status || 'unknown';
  const accumulation = data?.accumulation_level || 0;

  const statusColors: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    clean: 'success',
    accumulating: 'info',
    needs_inspection: 'warning',
    needs_cleaning: 'danger',
    fault: 'danger',
  };

  const statusColor = statusColors[status] || 'info';

  return (
    <Card className="metric-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Icon className={cn('w-5 h-5', color === 'blue' ? 'text-primary' : 'text-success')} />
          {name}
        </CardTitle>
        <StatusBadge status={status} size="sm" />
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm text-muted-foreground">{description}</p>

        {/* Accumulation Visual */}
        <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-foreground">Accumulation Level</h4>
            <Badge variant="outline" size="sm">{accumulation.toFixed(1)}%</Badge>
          </div>
          <div className="h-4 bg-background rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, accumulation))}%`,
                backgroundColor: accumulation > 80 ? 'hsl(var(--destructive))' :
                               accumulation > 60 ? 'hsl(var(--warning))' :
                               accumulation > 30 ? 'hsl(var(--info))' : 'hsl(var(--success))',
              }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
            <span>Clean: 0%</span>
            <span>Inspection: 60%</span>
            <span>Cleaning: 80%</span>
          </div>
        </div>

        {/* Status Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <DetailItem label="Status" value={status.replace('_', ' ').toUpperCase()} />
          <DetailItem label="Accumulation" value={`${accumulation.toFixed(1)}%`} />
          <DetailItem
            label="Last Inspection"
            value={data?.last_inspection ? new Date(data.last_inspection).toLocaleDateString() : 'Never'}
          />
          <DetailItem
            label="Last Cleaning"
            value={data?.last_cleaning ? new Date(data.last_cleaning).toLocaleDateString() : 'Never'}
          />
          <DetailItem
            label="Next Maintenance Due"
            value={data?.next_maintenance_due ? new Date(data.next_maintenance_due).toLocaleDateString() : 'N/A'}
          />
          <DetailItem
            label="Pressure Drop"
            value={data?.pressure_drop ? `${data.pressure_drop.toFixed(1)} kPa` : 'N/A (No sensor)'}
          />
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          <Button variant="secondary" size="sm">
            <CheckCircle className="w-3 h-3" />
            Mark Inspected
          </Button>
          <Button variant="secondary" size="sm">
            <Trash2 className="w-3 h-3" />
            Mark Cleaned
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Maintenance Item Component
interface MaintenanceItemProps {
  filterName: string;
  lastInspection: string | null;
  lastCleaning: string | null;
  nextDue: string | null;
  status: string;
  accumulation: number;
}

function MaintenanceItem({ filterName, lastInspection, lastCleaning, nextDue, status, accumulation }: MaintenanceItemProps) {
  const isOverdue = nextDue && new Date(nextDue) < new Date();
  const isDueSoon = nextDue && new Date(nextDue) < new Date(Date.now() + 7 * 86400000);

  return (
    <div className={cn('p-4 rounded-lg border', isOverdue ? 'border-destructive/30 bg-destructive/5' : 'border-border/50')}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Filter className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-foreground">{filterName}</h4>
            <p className="text-sm text-muted-foreground">Accumulation: {accumulation.toFixed(1)}% • {status.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="text-right">
            <p className="text-muted-foreground">Next Due</p>
            <p className={cn('font-medium', isOverdue ? 'text-destructive' : isDueSoon ? 'text-warning' : 'text-foreground')}>
              {nextDue ? new Date(nextDue).toLocaleDateString() : 'Not scheduled'}
            </p>
          </div>
          {isOverdue && <Badge variant="danger" size="sm">OVERDUE</Badge>}
          {isDueSoon && !isOverdue && <Badge variant="warning" size="sm">DUE SOON</Badge>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border/50 text-sm">
        <div>
          <p className="text-muted-foreground">Last Inspection</p>
          <p className="font-medium">{lastInspection ? new Date(lastInspection).toLocaleDateString() : 'Never'}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Last Cleaning</p>
          <p className="font-medium">{lastCleaning ? new Date(lastCleaning).toLocaleDateString() : 'Never'}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Current Status</p>
          <StatusBadge status={status} size="sm" />
        </div>
      </div>
    </div>
  );
}

// Detail Item Component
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