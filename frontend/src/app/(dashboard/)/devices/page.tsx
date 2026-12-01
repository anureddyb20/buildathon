'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DevicesPage } from '@/components/dashboard/DevicesPage';

export default function DevicesPage() {
  return (
    <DashboardLayout>
      <DevicesPage />
    </DashboardLayout>
  );
}