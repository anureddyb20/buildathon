'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { HistoryPage } from '@/components/dashboard/HistoryPage';

export default function HistoryPage() {
  return (
    <DashboardLayout>
      <HistoryPage />
    </DashboardLayout>
  );
}