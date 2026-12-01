'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  Settings,
  RotateCcw,
  Save,
  AlertTriangle,
  Bell,
  Mail,
  Smartphone,
  Camera,
  Cpu,
  Wrench,
  Shield,
  Database,
  Key,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useData } from '@/context/DataContext';

export function SettingsPage() {
  const { settings, updateSettings, isDemoMode, setDemoMode } = useData();
  const [activeTab, setActiveTab] = useState<'general' | 'thresholds' | 'notifications' | 'camera' | 'ai' | 'mechanical' | 'maintenance' | 'security'>('general');
  const [editedSettings, setEditedSettings] = useState<Partial<typeof settings>>({});

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'thresholds', label: 'Thresholds', icon: AlertTriangle },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'ai', label: 'AI Model', icon: Cpu },
    { id: 'mechanical', label: 'Mechanical', icon: Wrench },
    { id: 'maintenance', label: 'Maintenance', icon: Shield },
    { id: 'security', label: 'Security', icon: Key },
  ];

  const handleSave = () => {
    updateSettings(editedSettings);
  };

  const handleChange = (path: string, value: unknown) => {
    const keys = path.split('.');
    const newSettings = { ...editedSettings };
    let obj = newSettings;
    for (let i = 0; i < keys.length - 1; i++) {
      obj[keys[i]] = { ...(obj[keys[i]] as object), ...{} };
      obj = obj[keys[i]] as Record<string, unknown>;
    }
    obj[keys[keys.length - 1]] = value;
    setEditedSettings(newSettings);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure system behavior, thresholds, and integrations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditedSettings({})}>
            <RotateCcw className="w-4 h-4" />
            Reset Changes
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            <Save className="w-4 h-4" />
            Save Settings
          </Button>
        </div>
      </div>

      {/* Demo Mode Toggle */}
      <Card className="metric-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            Demo Mode
          </CardTitle>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Simulation</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isDemoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
            <Badge variant={isDemoMode ? 'info' : 'success'} size="sm">
              {isDemoMode ? 'ENABLED' : 'DISABLED'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Demo mode generates simulated sensor readings, camera frames, and AI detections for testing and demonstration purposes.
            Disable when connecting actual hardware.
          </p>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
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

      {/* Settings Panels */}
      <div className="space-y-6">
        {renderSettingsPanel()}
      </div>
    </div>
  );

  function renderSettingsPanel() {
    if (!settings) return null;

    switch (activeTab) {
      case 'general':
        return (
          <SettingsPanel title="General Settings" icon={Settings}>
            <SettingRow
              label="System Name"
              description="Display name for this monitoring station"
              renderInput={() => (
                <Input value={editedSettings.system_name || 'Smart Drainage System'} onChange={(e) => handleChange('system_name', e.target.value)} />
              )}
            />
            <SettingRow
              label="Station Location"
              description="Physical location identifier"
              renderInput={() => (
                <Input value={editedSettings.location || 'Station Alpha'} onChange={(e) => handleChange('location', e.target.value)} />
              )}
            />
            <SettingRow
              label="Timezone"
              description="Timezone for timestamps and scheduling"
              renderInput={() => (
                <Select
                  value={editedSettings.timezone || 'UTC'}
                  onValueChange={(v) => handleChange('timezone', v)}
                  options={[
                    { value: 'UTC', label: 'UTC' },
                    { value: 'America/New_York', label: 'Eastern Time' },
                    { value: 'America/Chicago', label: 'Central Time' },
                    { value: 'America/Denver', label: 'Mountain Time' },
                    { value: 'America/Los_Angeles', label: 'Pacific Time' },
                  ]}
                />
              )}
            />
            <SettingRow
              label="Language"
              description="Interface language"
              renderInput={() => (
                <Select
                  value={editedSettings.language || 'en'}
                  onValueChange={(v) => handleChange('language', v)}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'es', label: 'Spanish' },
                    { value: 'fr', label: 'French' },
                    { value: 'de', label: 'German' },
                  ]}
                />
              )}
            />
          </SettingsPanel>
        );

      case 'thresholds':
        return (
          <SettingsPanel title="Detection Thresholds" icon={AlertTriangle}>
            <SettingRow
              label="Chamber Nearly Full"
              description="Fill percentage to trigger nearly full warning"
              renderInput={() => (
                <Input type="number" min="0" max="100" value={editedSettings.thresholds?.chamber_nearly_full || settings.thresholds.chamber_nearly_full} onChange={(e) => handleChange('thresholds.chamber_nearly_full', Number(e.target.value))} />
              )}
              unit="%"
            />
            <SettingRow
              label="Chamber Full"
              description="Fill percentage to trigger full chamber alert"
              renderInput={() => (
                <Input type="number" min="0" max="100" value={editedSettings.thresholds?.chamber_full || settings.thresholds.chamber_full} onChange={(e) => handleChange('thresholds.chamber_full', Number(e.target.value))} />
              )}
              unit="%"
            />
            <SettingRow
              label="Low Flow Threshold"
              description="Flow rate below which low flow warning triggers"
              renderInput={() => (
                <Input type="number" step="0.1" min="0" value={editedSettings.thresholds?.flow_low_threshold || settings.thresholds.flow_low_threshold} onChange={(e) => handleChange('thresholds.flow_low_threshold', Number(e.target.value))} />
              )}
              unit="L/min"
            />
            <SettingRow
              label="Zero Flow Threshold"
              description="Flow rate below which zero flow is detected"
              renderInput={() => (
                <Input type="number" step="0.01" min="0" value={editedSettings.thresholds?.flow_zero_threshold || settings.thresholds.flow_zero_threshold} onChange={(e) => handleChange('thresholds.flow_zero_threshold', Number(e.target.value))} />
              )}
              unit="L/min"
            />
            <SettingRow
              label="Accumulation Moderate"
              description="AI confidence threshold for moderate accumulation"
              renderInput={() => (
                <Input type="number" step="0.01" min="0" max="1" value={editedSettings.thresholds?.accumulation_moderate || settings.thresholds.accumulation_moderate} onChange={(e) => handleChange('thresholds.accumulation_moderate', Number(e.target.value))} />
              )}
            />
            <SettingRow
              label="Accumulation High"
              description="AI confidence threshold for high accumulation"
              renderInput={() => (
                <Input type="number" step="0.01" min="0" max="1" value={editedSettings.thresholds?.accumulation_high || settings.thresholds.accumulation_high} onChange={(e) => handleChange('thresholds.accumulation_high', Number(e.target.value))} />
              )}
            />
            <SettingRow
              label="Accumulation Overloading"
              description="AI confidence threshold for overloading detection"
              renderInput={() => (
                <Input type="number" step="0.01" min="0" max="1" value={editedSettings.thresholds?.accumulation_overloading || settings.thresholds.accumulation_overloading} onChange={(e) => handleChange('thresholds.accumulation_overloading', Number(e.target.value))} />
              )}
            />
            <SettingRow
              label="Flow Change Alert"
              description="Percentage drop in flow rate to trigger alert"
              renderInput={() => (
                <Input type="number" min="0" max="100" value={editedSettings.thresholds?.flow_change_alert || settings.thresholds.flow_change_alert} onChange={(e) => handleChange('thresholds.flow_change_alert', Number(e.target.value))} />
              )}
              unit="%"
            />
            <SettingRow
              label="Persistence Check Count"
              description="Consecutive readings required for confirmation"
              renderInput={() => (
                <Input type="number" min="1" max="10" value={editedSettings.thresholds?.persistence_check_count || settings.thresholds.persistence_check_count} onChange={(e) => handleChange('thresholds.persistence_check_count', Number(e.target.value))} />
              )}
            />
          </SettingsPanel>
        );

      case 'notifications':
        return (
          <SettingsPanel title="Notification Settings" icon={Bell}>
            <SettingRow
              label="Email Notifications"
              description="Send alert notifications via email"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.notifications?.email_enabled ?? settings.notifications.email_enabled}
                    onChange={(e) => handleChange('notifications.email_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
            <SettingRow
              label="SMS Notifications"
              description="Send critical alerts via SMS"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.notifications?.sms_enabled ?? settings.notifications.sms_enabled}
                    onChange={(e) => handleChange('notifications.sms_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
            <SettingRow
              label="Push Notifications"
              description="Send push notifications to mobile app"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.notifications?.push_enabled ?? settings.notifications.push_enabled}
                    onChange={(e) => handleChange('notifications.push_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
            <SettingRow
              label="Critical Only"
              description="Only send notifications for critical severity alerts"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.notifications?.critical_only ?? settings.notifications.critical_only}
                    onChange={(e) => handleChange('notifications.critical_only', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
          </SettingsPanel>
        );

      case 'camera':
        return (
          <SettingsPanel title="Camera Settings" icon={Camera}>
            <SettingRow
              label="Stream Enabled"
              description="Enable live camera streaming"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.camera?.stream_enabled ?? settings.camera.stream_enabled}
                    onChange={(e) => handleChange('camera.stream_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
            <SettingRow
              label="Snapshot Interval"
              description="Interval between automatic snapshots"
              renderInput={() => (
                <Input type="number" min="5" max="3600" value={editedSettings.camera?.snapshot_interval || settings.camera.snapshot_interval} onChange={(e) => handleChange('camera.snapshot_interval', Number(e.target.value))} />
              )}
              unit="seconds"
            />
            <SettingRow
              label="Resolution"
              description="Camera stream resolution"
              renderInput={() => (
                <Select
                  value={editedSettings.camera?.resolution || settings.camera.resolution}
                  onValueChange={(v) => handleChange('camera.resolution', v)}
                  options={[
                    { value: '640x480', label: '640x480 (VGA)' },
                    { value: '1280x720', label: '1280x720 (HD)' },
                    { value: '1920x1080', label: '1920x1080 (Full HD)' },
                  ]}
                />
              )}
            />
          </SettingsPanel>
        );

      case 'ai':
        return (
          <SettingsPanel title="AI Model Settings" icon={Cpu}>
            <SettingRow
              label="Detection Interval"
              description="How often to run AI detection on camera frames"
              renderInput={() => (
                <Input type="number" min="1" max="60" value={editedSettings.ai?.detection_interval || settings.ai.detection_interval} onChange={(e) => handleChange('ai.detection_interval', Number(e.target.value))} />
              )}
              unit="seconds"
            />
            <SettingRow
              label="Confidence Threshold"
              description="Minimum confidence for valid detections"
              renderInput={() => (
                <Input type="number" step="0.01" min="0" max="1" value={editedSettings.ai?.confidence_threshold || settings.ai.confidence_threshold} onChange={(e) => handleChange('ai.confidence_threshold', Number(e.target.value))} />
              )}
            />
            <SettingRow
              label="Model Path"
              description="Path to the trained model file"
              renderInput={() => (
                <Input value={editedSettings.ai?.model_path || settings.ai.model_path} onChange={(e) => handleChange('ai.model_path', e.target.value)} />
              )}
            />
          </SettingsPanel>
        );

      case 'mechanical':
        return (
          <SettingsPanel title="Mechanical System Settings" icon={Wrench}>
            <SettingRow
              label="Auto Cycle Enabled"
              description="Automatically run waste removal cycles"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.mechanical?.auto_cycle_enabled ?? settings.mechanical.auto_cycle_enabled}
                    onChange={(e) => handleChange('mechanical.auto_cycle_enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
            <SettingRow
              label="Cycle Interval"
              description="Time between automatic waste removal cycles"
              renderInput={() => (
                <Input type="number" min="5" max="1440" value={editedSettings.mechanical?.cycle_interval_minutes || settings.mechanical.cycle_interval_minutes} onChange={(e) => handleChange('mechanical.cycle_interval_minutes', Number(e.target.value))} />
              )}
              unit="minutes"
            />
            <SettingRow
              label="Safety Confirmation Required"
              description="Require manual confirmation before mechanical operations"
              renderInput={() => (
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editedSettings.mechanical?.safety_confirmation_required ?? settings.mechanical.safety_confirmation_required}
                    onChange={(e) => handleChange('mechanical.safety_confirmation_required', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              )}
            />
          </SettingsPanel>
        );

      case 'maintenance':
        return (
          <SettingsPanel title="Maintenance Schedule" icon={Shield}>
            <SettingRow
              label="Filter Inspection Interval"
              description="Days between filter inspection reminders"
              renderInput={() => (
                <Input type="number" min="1" max="90" value={editedSettings.maintenance?.filter_inspection_interval_days || settings.maintenance.filter_inspection_interval_days} onChange={(e) => handleChange('maintenance.filter_inspection_interval_days', Number(e.target.value))} />
              )}
              unit="days"
            />
            <SettingRow
              label="Chamber Cleaning Reminder"
              description="Fill percentage to trigger cleaning reminder"
              renderInput={() => (
                <Input type="number" min="0" max="100" value={editedSettings.maintenance?.chamber_cleaning_reminder_threshold || settings.maintenance.chamber_cleaning_reminder_threshold} onChange={(e) => handleChange('maintenance.chamber_cleaning_reminder_threshold', Number(e.target.value))} />
              )}
              unit="%"
            />
          </SettingsPanel>
        );

      case 'security':
        return (
          <SettingsPanel title="Security Settings" icon={Key}>
            <SettingRow
              label="API Key"
              description="API key for external integrations"
              renderInput={() => (
                <Input type="password" value={editedSettings.api_key || ''} placeholder="••••••••" onChange={(e) => handleChange('api_key', e.target.value)} />
              )}
            />
            <SettingRow
              label="Webhook URL"
              description="Webhook endpoint for alert notifications"
              renderInput={() => (
                <Input value={editedSettings.webhook_url || ''} placeholder="https://example.com/webhook" onChange={(e) => handleChange('webhook_url', e.target.value)} />
              )}
            />
            <SettingRow
              label="Data Retention"
              description="How long to keep historical data"
              renderInput={() => (
                <Select
                  value={editedSettings.data_retention_days || '90'}
                  onValueChange={(v) => handleChange('data_retention_days', v)}
                  options={[
                    { value: '30', label: '30 Days' },
                    { value: '90', label: '90 Days' },
                    { value: '180', label: '180 Days' },
                    { value: '365', label: '1 Year' },
                  ]}
                />
              )}
            />
          </SettingsPanel>
        );

      default:
        return null;
    }
  }
}

// Settings Panel Component
interface SettingsPanelProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}

function SettingsPanel({ title, icon: Icon, children }: SettingsPanelProps) {
  return (
    <Card className="metric-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">{children}</div>
      </CardContent>
    </Card>
  );
}

// Setting Row Component
interface SettingRowProps {
  label: string;
  description: string;
  renderInput: () => React.ReactNode;
  unit?: string;
}

function SettingRow({ label, description, renderInput, unit }: SettingRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-lg bg-secondary/30 border border-border/50">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-foreground">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        {renderInput()}
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}