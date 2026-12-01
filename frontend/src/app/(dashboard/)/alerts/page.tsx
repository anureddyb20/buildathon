'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AlertsPage as AlertsPageComponent } from '@/components/alerts/AlertsPage';

export default function AlertsPage() {
  return (
    <DashboardLayout>
      <AlertsPageComponent />
    </DashboardLayout>
  );
}