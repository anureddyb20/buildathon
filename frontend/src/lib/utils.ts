import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(timestamp: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    ...options,
  });
}

export function formatRelativeTime(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatTimestamp(date, { hour: '2-digit', minute: '2-digit' });
}

export function formatNumber(value: number, decimals = 1): string {
  if (value >= 1000000) return (value / 1000000).toFixed(decimals) + 'M';
  if (value >= 1000) return (value / 1000).toFixed(decimals) + 'K';
  return value.toFixed(decimals);
}

export function calculatePercentage(value: number, max: number): number {
  if (max === 0) return 0;
  return Math.min(100, Math.max(0, (value / max) * 100));
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    normal: 'text-success',
    healthy: 'text-success',
    online: 'text-success',
    connected: 'text-success',
    warning: 'text-warning',
    degraded: 'text-warning',
    low: 'text-warning',
    filling: 'text-warning',
    nearly_full: 'text-warning',
    moderate: 'text-warning',
    high: 'text-warning',
    critical: 'text-destructive',
    error: 'text-destructive',
    offline: 'text-destructive',
    disconnected: 'text-destructive',
    fault: 'text-destructive',
    full: 'text-destructive',
    overloading: 'text-destructive',
    zero: 'text-destructive',
    abnormal: 'text-destructive',
    idle: 'text-muted-foreground',
    maintenance: 'text-info',
    calibrating: 'text-info',
  };
  return colors[status.toLowerCase()] || 'text-muted-foreground';
}

export function getStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    normal: 'status-normal',
    healthy: 'status-normal',
    online: 'status-normal',
    connected: 'status-normal',
    warning: 'status-warning',
    degraded: 'status-warning',
    low: 'status-warning',
    filling: 'status-warning',
    nearly_full: 'status-warning',
    moderate: 'status-warning',
    high: 'status-warning',
    critical: 'status-critical',
    error: 'status-critical',
    offline: 'status-offline',
    disconnected: 'status-offline',
    fault: 'status-critical',
    full: 'status-critical',
    overloading: 'status-critical',
    zero: 'status-critical',
    abnormal: 'status-critical',
    idle: 'status-offline',
    maintenance: 'status-warning',
    calibrating: 'status-warning',
  };
  return classes[status.toLowerCase()] || 'status-offline';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function parseConnectionStatus(status: string): 'connected' | 'connecting' | 'disconnected' | 'error' {
  const validStatuses = ['connected', 'connecting', 'disconnected', 'error'] as const;
  return validStatuses.includes(status as any) ? status as any : 'disconnected';
}

export function getSeverityColor(severity: 'info' | 'warning' | 'critical'): string {
  switch (severity) {
    case 'critical': return 'text-destructive';
    case 'warning': return 'text-warning';
    case 'info': return 'text-info';
    default: return 'text-muted-foreground';
  }
}

export function getSeverityBg(severity: 'info' | 'warning' | 'critical'): string {
  switch (severity) {
    case 'critical': return 'bg-destructive/20 border-destructive/30';
    case 'warning': return 'bg-warning/20 border-warning/30';
    case 'info': return 'bg-info/20 border-info/30';
    default: return 'bg-muted border-border';
  }
}

export function formatFlowRate(lpm: number): string {
  if (lpm < 1) return `${(lpm * 1000).toFixed(0)} mL/min`;
  if (lpm < 100) return `${lpm.toFixed(1)} L/min`;
  return `${lpm.toFixed(0)} L/min`;
}

export function formatVolume(liters: number): string {
  if (liters < 1) return `${(liters * 1000).toFixed(0)} mL`;
  if (liters < 1000) return `${liters.toFixed(1)} L`;
  return `${(liters / 1000).toFixed(2)} m³`;
}

export function formatDistance(cm: number): string {
  if (cm < 100) return `${cm.toFixed(1)} cm`;
  return `${(cm / 100).toFixed(2)} m`;
}

export function getChamberStatusColor(status: string): 'success' | 'warning' | 'danger' | 'info' | 'primary' {
  switch (status) {
    case 'normal': return 'success';
    case 'filling': return 'info';
    case 'nearly_full': return 'warning';
    case 'full': return 'danger';
    default: return 'info';
  }
}

export function getAccumulationLevelColor(level: string): string {
  switch (level) {
    case 'normal': return 'text-success';
    case 'moderate': return 'text-info';
    case 'high': return 'text-warning';
    case 'overloading': return 'text-destructive';
    default: return 'text-muted-foreground';
  }
}

export function getAccumulationLevelBg(level: string): string {
  switch (level) {
    case 'normal': return 'bg-success/20 border-success/30';
    case 'moderate': return 'bg-info/20 border-info/30';
    case 'high': return 'bg-warning/20 border-warning/30';
    case 'overloading': return 'bg-destructive/20 border-destructive/30';
    default: return 'bg-muted border-border';
  }
}