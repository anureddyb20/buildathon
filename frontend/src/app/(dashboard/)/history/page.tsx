'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HistoryPage as HistoryPageComponent } from '@/components/dashboard/HistoryPage';

export default function HistoryPage() {
  return (
    <DashboardLayout>
      <HistoryPageComponent />
    </DashboardLayout>
  );
}