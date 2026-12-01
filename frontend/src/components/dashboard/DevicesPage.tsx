'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  HardDrive,
  Wifi,
  WifiOff,
  Cpu,
  Camera,
  Activity,
  Box,
  AlertTriangle,
  Settings,
  RotateCcw,
  Eye,
  Edit,
  Trash2,
  Plus,
  BarChart3,
  Waves,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatRelativeTime } from '@/lib/utils';

export function DevicesPage() {
  const { devices } = useData();

  const deviceTypes = {
    esp32: { label: 'ESP32 Controller', icon: Cpu, color: 'primary' },
    camera: { label: 'Camera', icon: Camera, color: 'info' },
    ai_server: { label: 'AI Server', icon: Activity, color: 'purple' },
    sensor_ultrasonic: { label: 'Ultrasonic Sensor', icon: Activity, color: 'warning' },
    sensor_flow: { label: 'Flow Sensor', icon: Waves, color: 'info' },
    servo_mg996r: { label: 'MG996R Servo', icon: Cpu, color: 'success' },
    servo_sg90: { label: 'SG90 Servo', icon: Cpu, color: 'success' },
  } as const;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Device Management</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage all connected hardware devices
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RotateCcw className="w-4 h-4" />
            Refresh
          </Button>
          <Button variant="primary" size="sm">
            <Plus className="w-4 h-4" />
            Add Device
          </Button>
        </div>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {devices.map((device) => {
          const typeInfo = deviceTypes[device.type as keyof typeof deviceTypes] || { label: device.type, icon: HardDrive, color: 'primary' };
          const Icon = typeInfo.icon;

          return (
            <DeviceCard
              key={device.device_id}
              device={device}
              typeInfo={typeInfo}
            />
          );
        })}
      </div>

      {/* Device Statistics */}
      <Card className="metric-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Device Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatItem
              label="Total Devices"
              value={devices.length}
              icon={HardDrive}
              color="primary"
            />
            <StatItem
              label="Online"
              value={devices.filter(d => d.status === 'connected').length}
              icon={Wifi}
              color="success"
            />
            <StatItem
              label="Offline"
              value={devices.filter(d => d.status === 'disconnected').length}
              icon={WifiOff}
              color="danger"
            />
            <StatItem
              label="Errors"
              value={devices.filter(d => d.status === 'error').length}
              icon={AlertTriangle}
              color="warning"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Device Card Component
interface DeviceCardProps {
  device: {
    device_id: string;
    name: string;
    type: string;
    status: string;
    location: string;
    firmware_version: string;
    last_seen: string;
    configuration: Record<string, unknown>;
    is_demo: boolean;
  };
  typeInfo: {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  };
}

function DeviceCard({ device, typeInfo }: DeviceCardProps) {
  const { device_id, name, type, status, location, firmware_version, last_seen, configuration, is_demo } = device;
  const { label: typeLabel, icon: Icon, color } = typeInfo;

  const colorMap: Record<string, string> = {
    primary: 'text-primary',
    info: 'text-info',
    warning: 'text-warning',
    success: 'text-success',
    danger: 'text-destructive',
    purple: 'text-purple-500',
  };

  const bgMap: Record<string, string> = {
    primary: 'bg-primary/10',
    info: 'bg-info/10',
    warning: 'bg-warning/10',
    success: 'bg-success/10',
    danger: 'bg-destructive/10',
    purple: 'bg-purple-500/10',
  };

  return (
    <Card className="metric-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Icon className={cn('w-5 h-5', colorMap[color] || 'text-primary')} />
          {name}
        </CardTitle>
        <div className="flex items-center gap-2">
          <StatusBadge status={status} size="sm" />
          {is_demo && <Badge variant="info" size="sm">DEMO</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{typeLabel}</span>
          <span>•</span>
          <span>{location}</span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <DetailItem label="Device ID" value={device_id} />
          <DetailItem label="Firmware" value={firmware_version} />
          <DetailItem label="Status" value={status.toUpperCase()} />
          <DetailItem
            label="Last Seen"
            value={last_seen ? formatRelativeTime(last_seen) : 'Never'}
          />
        </div>

        <div className="pt-4 border-t border-border">
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Configuration</h4>
          <div className="text-xs text-muted-foreground font-mono max-h-24 overflow-y-auto">
            {Object.entries(configuration).map(([key, value]) => (
              <div key={key} className="flex justify-between py-1 border-b border-border/50">
                <span>{key}</span>
                <span className="text-foreground">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 pt-2 border-t border-border">
          <Button variant="secondary" size="sm" className="flex-1">
            <Eye className="w-3 h-3" />
            View
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <Edit className="w-3 h-3" />
            Config
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Stat Item Component
interface StatItemProps {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
}

function StatItem({ label, value, icon: Icon, color }: StatItemProps) {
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
      <span className={cn('text-3xl font-bold', colorMap[color])}>{value}</span>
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
      <p className="text-sm font-medium text-foreground font-mono truncate">{value}</p>
    </div>
  );
}