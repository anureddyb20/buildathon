'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { OverviewDashboard } from '@/components/dashboard/OverviewDashboard';

export default function OverviewPage() {
  return (
    <DashboardLayout>
      <OverviewDashboard />
    </DashboardLayout>
  );
}