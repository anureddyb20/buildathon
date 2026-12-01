'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  dotColor?: string;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot, dotColor, children, ...props }, ref) => {
    const variants = {
      default: 'bg-secondary text-secondary-foreground border border-border',
      success: 'bg-success/20 text-success border border-success/30',
      warning: 'bg-warning/20 text-warning border border-warning/30',
      danger: 'bg-destructive/20 text-destructive border border-destructive/30',
      info: 'bg-info/20 text-info border border-info/30',
      outline: 'bg-transparent text-foreground border border-border',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-xs',
      lg: 'px-3 py-1 text-sm',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 font-medium rounded-full',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: dotColor || 'currentColor' }}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

// Status-specific badge component
interface StatusBadgeProps {
  status: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

export function StatusBadge({ status, label, size = 'md', showDot = true }: StatusBadgeProps) {
  const statusLower = status.toLowerCase();
  
  const variantMap: Record<string, BadgeProps['variant']> = {
    normal: 'success',
    healthy: 'success',
    online: 'success',
    connected: 'success',
    warning: 'warning',
    degraded: 'warning',
    low: 'warning',
    filling: 'warning',
    nearly_full: 'warning',
    moderate: 'warning',
    high: 'warning',
    critical: 'danger',
    error: 'danger',
    offline: 'danger',
    disconnected: 'danger',
    fault: 'danger',
    full: 'danger',
    overloading: 'danger',
    zero: 'danger',
    abnormal: 'danger',
    idle: 'default',
    maintenance: 'info',
    calibrating: 'info',
  };

  const dotColorMap: Record<string, string> = {
    normal: 'hsl(var(--success))',
    healthy: 'hsl(var(--success))',
    online: 'hsl(var(--success))',
    connected: 'hsl(var(--success))',
    warning: 'hsl(var(--warning))',
    degraded: 'hsl(var(--warning))',
    low: 'hsl(var(--warning))',
    filling: 'hsl(var(--warning))',
    nearly_full: 'hsl(var(--warning))',
    moderate: 'hsl(var(--warning))',
    high: 'hsl(var(--warning))',
    critical: 'hsl(var(--destructive))',
    error: 'hsl(var(--destructive))',
    offline: 'hsl(var(--destructive))',
    disconnected: 'hsl(var(--destructive))',
    fault: 'hsl(var(--destructive))',
    full: 'hsl(var(--destructive))',
    overloading: 'hsl(var(--destructive))',
    zero: 'hsl(var(--destructive))',
    abnormal: 'hsl(var(--destructive))',
    idle: 'hsl(var(--muted-foreground))',
    maintenance: 'hsl(var(--info))',
    calibrating: 'hsl(var(--info))',
  };

  const variant = variantMap[statusLower] || 'default';
  const dotColor = dotColorMap[statusLower];
  const displayLabel = label || status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <Badge variant={variant} size={size} dot={showDot} dotColor={dotColor}>
      {displayLabel}
    </Badge>
  );
}