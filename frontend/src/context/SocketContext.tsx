'use client';

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
  WSEvents,
  UltrasonicReading,
  FlowReading,
  ESP32Status,
  CameraFrame,
  AIDetection,
  CameraStatus,
  AIModelStatus,
  WasteAccumulationEvent,
  OverloadingDetection,
  FilterStatusData,
  MechanicalComponent,
  MechanicalOperation,
  ChamberData,
  SystemAlert,
  SystemHealth,
} from '@/types';

type SocketEventMap = {
  [K in keyof WSEvents]: (data: WSEvents[K]) => void;
};

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;
  on: <K extends keyof WSEvents>(event: K, handler: SocketEventMap[K]) => void;
  off: <K extends keyof WSEvents>(event: K, handler?: SocketEventMap[K]) => void;
  emit: (event: string, data?: unknown) => void;
  requestDemoData: () => void;
  toggleDemoMode: (enabled: boolean) => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

// Connect to same origin (unified server on port 3000)
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || '';

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const handlersRef = useRef<Map<string, Set<Function>>>(new Map());

  useEffect(() => {
    // Connect to same origin - Socket.IO will use the current page's origin
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      autoConnect: true,
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      setConnectionError(null);
      console.log('[Socket] Connected:', newSocket.id);
    });

    newSocket.on('disconnect', (reason) => {
      setIsConnected(false);
      console.log('[Socket] Disconnected:', reason);
    });

    newSocket.on('connect_error', (error) => {
      setConnectionError(error.message);
      console.error('[Socket] Connection error:', error.message);
    });

    // Forward all events to registered handlers
    newSocket.onAny((eventName, ...args) => {
      const handlers = handlersRef.current.get(eventName);
      if (handlers) {
        handlers.forEach(handler => {
          try {
            handler(args[0]);
          } catch (error) {
            console.error(`[Socket] Handler error for ${eventName}:`, error);
          }
        });
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
      handlersRef.current.clear();
    };
  }, []);

  const on = useCallback(<K extends keyof WSEvents>(event: K, handler: SocketEventMap[K]) => {
    if (!handlersRef.current.has(event)) {
      handlersRef.current.set(event, new Set());
    }
    handlersRef.current.get(event)!.add(handler);
  }, []);

  const off = useCallback(<K extends keyof WSEvents>(event: K, handler?: SocketEventMap[K]) => {
    if (handler) {
      handlersRef.current.get(event)?.delete(handler);
    } else {
      handlersRef.current.delete(event);
    }
  }, []);

  const emit = useCallback((event: string, data?: unknown) => {
    socket?.emit(event, data);
  }, [socket]);

  const requestDemoData = useCallback(() => {
    socket?.emit('demo:request_data');
  }, [socket]);

  const toggleDemoMode = useCallback((enabled: boolean) => {
    socket?.emit('demo:toggle', { enabled });
  }, [socket]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, connectionError, on, off, emit, requestDemoData, toggleDemoMode }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}

// Typed hook for specific events
export function useSocketEvent<K extends keyof WSEvents>(
  event: K,
  handler: (data: WSEvents[K]) => void,
  deps: React.DependencyList = []
) {
  const { on, off } = useSocket();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const wrappedHandler = (data: WSEvents[K]) => handlerRef.current(data);
    on(event, wrappedHandler);
    return () => off(event, wrappedHandler);
  }, [event, on, off, ...deps]);
}