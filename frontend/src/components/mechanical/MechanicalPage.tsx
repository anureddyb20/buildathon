'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  Cpu,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Play,
  Pause,
  Settings,
  Wrench,
  History,
  Shield,
  AlertCircle,
  Zap,
} from 'lucide-react';
import { useData } from '@/context/DataContext';
import { formatNumber } from '@/lib/utils';

export function MechanicalPage() {
  const {
    mechanicalComponents,
    mechanicalOperations,
    mechanicalHistory,
    triggerMechanicalOperation,
  } = useData();

  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [operationType, setOperationType] = useState<'auto_cycle' | 'manual_trigger' | 'maintenance' | 'emergency'>('manual_trigger');
  const [confirmAction, setConfirmAction] = useState(false);

  const handleTrigger = (componentId: string) => {
    setSelectedComponent(componentId);
    setConfirmAction(true);
  };

  const executeOperation = () => {
    if (selectedComponent) {
      triggerMechanicalOperation(selectedComponent, operationType);
      setConfirmAction(false);
      setSelectedComponent(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Mechanical System Monitoring</h1>
          <p className="text-muted-foreground mt-1">
            Servo motors, rake mechanism, and bypass valve control
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm">
            <RotateCcw className="w-4 h-4" />
            Refresh Status
          </Button>
        </div>
      </div>

      {/* System Overview */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" />
            System Status
          </CardTitle>
          <Badge variant="success" size="sm" dot>OPERATIONAL</Badge>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatusMetric
              label="Auto Cycle"
              value="ENABLED"
              icon={RotateCcw}
              color="success"
            />
            <StatusMetric
              label="Safety Lock"
              value="ENGAGED"
              color="success"
              icon={Shield}
            />
            <StatusMetric
              label="Total Cycles Today"
              value="12"
              icon={History}
              color="primary"
            />
            <StatusMetric
              label="Last Operation"
              value="2 min ago"
              icon={History}
              color="info"
            />
          </div>
        </CardContent>
      </Card>

      {/* Mechanical Components */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {mechanicalComponents.map((component) => (
          <ComponentCard
            key={component.component_id}
            component={component}
            onTrigger={handleTrigger}
          />
        ))}
      </div>

      {/* Operation History */}
      <Card className="chart-container">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Recent Operations
          </CardTitle>
          <Badge variant="outline" size="sm">{mechanicalOperations.length} recent</Badge>
        </CardHeader>
        <CardContent>
          {mechanicalOperations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="table-header">Time</th>
                    <th className="table-header">Component</th>
                    <th className="table-header">Type</th>
                    <th className="table-header">Status</th>
                    <th className="table-header">Duration</th>
                    <th className="table-header">Initiated By</th>
                  </tr>
                </thead>
                <tbody>
                  {mechanicalOperations.slice(0, 20).map((op) => (
                    <tr key={op.id} className="border-b border-border/50 hover:bg-secondary/30">
                      <td className="table-cell">{new Date(op.timestamp).toLocaleTimeString()}</td>
                      <td className="table-cell font-mono">{op.component_id}</td>
                      <td className="table-cell">
                        <Badge variant="outline" size="sm">{op.operation_type.replace('_', ' ')}</Badge>
                      </td>
                      <td className="table-cell">
                        <Badge variant={op.status === 'completed' ? 'success' : 'danger'} size="sm">
                          {op.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="table-cell">{op.duration_ms}ms</td>
                      <td className="table-cell">{op.initiated_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No operations recorded</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      {confirmAction && selectedComponent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md mx-4 animate-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-warning" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Confirm Mechanical Operation</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              You are about to trigger a <strong>{operationType.replace('_', ' ')}</strong> on <strong>{selectedComponent}</strong>.
              This will activate physical hardware. Ensure the area is clear and safe.
            </p>
            <div className="space-y-3 mb-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="operationType"
                  value="manual_trigger"
                  checked={operationType === 'manual_trigger'}
                  onChange={(e) => setOperationType('manual_trigger')}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                />
                <span className="text-sm text-foreground">Manual Trigger</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="operationType"
                  value="maintenance"
                  checked={operationType === 'maintenance'}
                  onChange={(e) => setOperationType('maintenance')}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                />
                <span className="text-sm text-foreground">Maintenance Cycle</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="operationType"
                  value="emergency"
                  checked={operationType === 'emergency'}
                  onChange={(e) => setOperationType('emergency')}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                />
                <span className="text-sm text-foreground">Emergency Override</span>
              </label>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirmAction(false)}>
                Cancel
              </Button>
              <Button variant="danger" className="flex-1" onClick={executeOperation}>
                <Zap className="w-4 h-4" />
                Execute
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Component Card
interface ComponentCardProps {
  component: {
    component_id: string;
    name: string;
    type: string;
    status: string;
    current_position: number;
    target_position: number | null;
    total_cycles: number;
    last_operation: string | null;
    fault_message: string | null;
    is_demo: boolean;
  };
  onTrigger: (componentId: string) => void;
}

function ComponentCard({ component, onTrigger }: ComponentCardProps) {
  const { name, type, status, current_position, target_position, total_cycles, last_operation, fault_message } = component;

  const typeLabels: Record<string, string> = {
    servo_mg996r: 'MG996R Servo',
    servo_sg90: 'SG90 Servo',
    rake_pusher: 'Rake/Pusher',
    bypass_mechanism: 'Bypass Valve',
  };

  const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    servo_mg996r: Cpu,
    servo_sg90: Cpu,
    rake_pusher: Wrench,
    bypass_mechanism: Settings,
  };

  const Icon = typeIcons[type] || Cpu;

  return (
    <Card className="metric-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-primary" />
          {name}
        </CardTitle>
        <StatusBadge status={status} size="sm" />
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{typeLabels[type] || type}</p>

        {/* Position Indicator */}
        <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Current Position</span>
            <Badge variant="outline" size="sm">{current_position}°</Badge>
          </div>
          <div className="h-3 bg-background rounded-full overflow-hidden relative">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${(current_position / 180) * 100}%` }}
            />
            {target_position !== null && (
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-warning"
                style={{ left: `${(target_position / 180) * 100}%` }}
              />
            )}
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>0°</span>
            <span>90°</span>
            <span>180°</span>
          </div>
          {target_position !== null && (
            <p className="text-xs text-warning mt-1">Target: {target_position}°</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <DetailItem label="Total Cycles" value={formatNumber(total_cycles)} />
          <DetailItem
            label="Last Operation"
            value={last_operation ? new Date(last_operation).toLocaleTimeString() : 'Never'}
          />
        </div>

        {fault_message && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
            <p className="text-sm text-destructive flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Fault: {fault_message}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-border">
          <Button variant="secondary" size="sm" className="flex-1" onClick={() => onTrigger(component.component_id)}>
            <Play className="w-3 h-3" />
            Trigger
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <Settings className="w-3 h-3" />
            Config
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Status Metric
interface StatusMetricProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'success' | 'warning' | 'danger' | 'primary' | 'info';
}

function StatusMetric({ label, value, icon: Icon, color }: StatusMetricProps) {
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
      <span className={cn('text-xl font-bold', colorMap[color])}>{value}</span>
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