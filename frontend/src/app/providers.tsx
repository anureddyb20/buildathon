'use client';

import React from 'react';
import { SocketProvider } from '@/context/SocketContext';
import { DataProvider } from '@/context/DataContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SocketProvider>
      <DataProvider>
        {children}
      </DataProvider>
    </SocketProvider>
  );
}