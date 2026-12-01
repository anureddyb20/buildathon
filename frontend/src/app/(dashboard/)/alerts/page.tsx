'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AlertsPage } from '@/components/alerts/AlertsPage';

export default function AlertsPage() {
  return (
    <DashboardLayout>
      <AlertsPage />
    </DashboardLayout>
  );
}