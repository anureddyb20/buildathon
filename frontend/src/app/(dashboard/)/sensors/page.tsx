'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SensorsPage } from '@/components/sensors/SensorsPage';

export default function SensorsPage() {
  return (
    <DashboardLayout>
      <SensorsPage />
    </DashboardLayout>
  );
}