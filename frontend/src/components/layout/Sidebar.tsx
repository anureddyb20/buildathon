'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Activity,
  Video,
  Package,
  Waves,
  Filter,
  Cpu,
  Box,
  AlertTriangle,
  History,
  Settings,
  HardDrive,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useData } from '@/context/DataContext';

const navigation = [
  { name: 'Overview', href: '/overview', icon: LayoutDashboard },
  { name: 'Live Sensor Monitoring', href: '/sensors', icon: Activity },
  { name: 'Live Camera & AI Detection', href: '/camera', icon: Video },
  { name: 'Waste Accumulation Monitoring', href: '/waste-accumulation', icon: Package },
  { name: 'Water Flow Monitoring', href: '/water-flow', icon: Waves },
  { name: 'Filter Monitoring', href: '/filters', icon: Filter },
  { name: 'Mechanical System Monitoring', href: '/mechanical', icon: Cpu },
  { name: 'Waste Collection Chamber', href: '/chamber', icon: Box },
  { name: 'Alerts & Notifications', href: '/alerts', icon: AlertTriangle },
  { name: 'History & Analytics', href: '/history', icon: History },
  { name: 'Device Management', href: '/devices', icon: HardDrive },
  { name: 'Settings', href: '/settings', icon: Settings },
] as const;

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { unreadAlertsCount, systemHealth } = useData();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full bg-card border-r border-border transition-all duration-300 flex flex-col',
        collapsed ? 'w-20' : 'w-72'
      )}
    >
      {/* Logo / Brand */}
      <div className={cn('flex items-center justify-between h-16 px-4 border-b border-border', collapsed && 'justify-center')}>
        {!collapsed && (
          <Link href="/overview" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">SMART DRAINAGE</span>
              <span className="text-xs text-muted-foreground">MONITORING SYSTEM</span>
            </div>
          </Link>
        )}
        {collapsed && (
          <Link href="/overview" className="flex items-center justify-center" title="Smart Drainage System">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors',
            collapsed && 'ml-auto'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1" role="navigation" aria-label="Main navigation">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const showBadge = item.name === 'Alerts & Notifications' && unreadAlertsCount > 0;
          const showCriticalBadge = item.name === 'Overview' && systemHealth?.critical_alerts_count && systemHealth.critical_alerts_count > 0;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'sidebar-link',
                isActive && 'sidebar-link-active',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? item.name : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-primary')} aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.name}</span>}
              {(showBadge || showCriticalBadge) && !collapsed && (
                <Badge variant={showCriticalBadge ? 'danger' : 'warning'} size="sm" className="ml-auto">
                  {showCriticalBadge ? systemHealth!.critical_alerts_count : unreadAlertsCount}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      {/* System Status Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground truncate">System Online</p>
              <p className="text-xs text-muted-foreground truncate">All systems operational</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}