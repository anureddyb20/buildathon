'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SensorsPage as SensorsPageComponent } from '@/components/sensors/SensorsPage';

export default function SensorsPage() {
  return (
    <DashboardLayout>
      <SensorsPageComponent />
    </DashboardLayout>
  );
}