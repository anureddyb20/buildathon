'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn, formatRelativeTime } from '@/lib/utils';
import { Bell, User, Wifi, WifiOff, AlertCircle, ChevronDown, MoreHorizontal, Activity, Waves, Video, Settings } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { useData } from '@/context/DataContext';
import { useSocket } from '@/context/SocketContext';

interface TopNavProps {
  sidebarCollapsed: boolean;
}

export function TopNav({ sidebarCollapsed }: TopNavProps) {
  const { isConnected, connectionError, requestDemoData } = useSocket();
  const { isDemoMode, setDemoMode, simulateUltrasonicReading, simulateFlowReading, simulateAIDetection, simulateOverloadingEvent } = useData();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const demoMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (demoMenuRef.current && !demoMenuRef.current.contains(event.target as Node)) {
        setDemoMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const alerts = [
    { id: '1', title: 'AI Overloading Detected', time: '2 min ago', severity: 'critical' as const, read: false },
    { id: '2', title: 'Chamber Nearly Full (82%)', time: '15 min ago', severity: 'warning' as const, read: false },
    { id: '3', title: 'Low Flow Rate: 1.2 L/min', time: '1 hour ago', severity: 'warning' as const, read: true },
    { id: '4', title: 'Camera Reconnected', time: '3 hours ago', severity: 'info' as const, read: true },
  ];

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 bg-background/95 backdrop-blur-sm border-b border-border flex items-center',
        sidebarCollapsed ? 'left-20' : 'left-72'
      )}
    >
      <div className="flex items-center justify-between w-full px-4 h-full">
        {/* Left: System Status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <StatusBadge status={isConnected ? 'connected' : 'disconnected'} label="System" size="sm" />
            {isDemoMode && (
              <Badge variant="info" size="sm" dot dotColor="hsl(var(--info))">
                DEMO MODE
              </Badge>
            )}
          </div>
          
          <div className="hidden md:flex items-center gap-3 text-sm text-muted-foreground">
            <span>Last updated:</span>
            <time className="font-mono text-foreground">{formatRelativeTime(new Date())}</time>
          </div>
        </div>

        {/* Right: Actions & User */}
        <div className="flex items-center gap-2">
          {/* Demo Mode Controls */}
          <div className="relative" ref={demoMenuRef}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDemoMenuOpen(!demoMenuOpen)}
              className="hidden sm:flex"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
            {demoMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 glass-panel rounded-lg shadow-lg py-2 border border-border animate-in">
                <div className="px-3 py-2 border-b border-border">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Demo Controls</p>
                </div>
                <div className="py-2 space-y-1">
                  <label className="flex items-center justify-between px-3 py-2 hover:bg-secondary rounded-md cursor-pointer">
                    <span className="text-sm text-foreground">Demo Mode</span>
                    <input
                      type="checkbox"
                      checked={isDemoMode}
                      onChange={(e) => setDemoMode(e.target.checked)}
                      className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                    />
                  </label>
                  <hr className="border-border mx-2" />
                  <button
                    onClick={simulateUltrasonicReading}
                    className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary rounded-md flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4" />
                    Simulate Ultrasonic Reading
                  </button>
                  <button
                    onClick={simulateFlowReading}
                    className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary rounded-md flex items-center gap-2"
                  >
                    <Waves className="w-4 h-4" />
                    Simulate Flow Reading
                  </button>
                  <button
                    onClick={simulateAIDetection}
                    className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary rounded-md flex items-center gap-2"
                  >
                    <Video className="w-4 h-4" />
                    Simulate AI Detection
                  </button>
                  <button
                    onClick={simulateOverloadingEvent}
                    className="w-full px-3 py-2 text-left text-sm text-destructive hover:bg-secondary rounded-md flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Simulate Overloading Event
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Demo Mode Toggle (Mobile) */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDemoMode(!isDemoMode)}
            className="sm:hidden"
            aria-label={isDemoMode ? 'Disable demo mode' : 'Enable demo mode'}
          >
            {isDemoMode ? (
              <Badge variant="info" size="sm">DEMO</Badge>
            ) : (
              <span className="text-xs text-muted-foreground">Live</span>
            )}
          </Button>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setNotificationOpen(!notificationOpen)}
              className="relative"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-medium flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
            {notificationOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 glass-panel rounded-lg shadow-lg border border-border animate-in max-h-96 overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">Notifications</h3>
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" className="text-xs">Mark all read</Button>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {alerts.map(alert => (
                    <div
                      key={alert.id}
                      className={cn(
                        'px-4 py-3 border-b border-border/50 hover:bg-secondary/50 transition-colors',
                        !alert.read && 'bg-primary/5'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <Badge variant={alert.severity === 'critical' ? 'danger' : alert.severity} size="sm">
                          {alert.severity}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{alert.title}</p>
                          <p className="text-xs text-muted-foreground">{alert.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {alerts.length === 0 && (
                    <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                      No notifications
                    </div>
                  )}
                </div>
                <div className="px-4 py-2 border-t border-border">
                  <Button variant="ghost" className="w-full text-sm" onClick={() => {}}>
                    View all alerts
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="relative"
              aria-label="User menu"
              aria-expanded={userMenuOpen}
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <User className="w-4 h-4 text-primary-foreground" />
              </div>
            </Button>
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 glass-panel rounded-lg shadow-lg border border-border animate-in py-2">
                <div className="px-3 py-2 border-b border-border">
                  <p className="text-sm font-medium text-foreground">Operator</p>
                  <p className="text-xs text-muted-foreground">admin@drainage.local</p>
                </div>
                <button className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary rounded-md flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Profile
                </button>
                <button className="w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary rounded-md flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Settings
                </button>
                <hr className="border-border mx-2 my-1" />
                <button className="w-full px-3 py-2 text-left text-sm text-destructive hover:bg-secondary rounded-md flex items-center gap-2">
                  <WifiOff className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}