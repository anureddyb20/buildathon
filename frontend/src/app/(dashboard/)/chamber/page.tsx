'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ChamberPage as ChamberPageComponent } from '@/components/dashboard/ChamberPage';

export default function ChamberPage() {
  return (
    <DashboardLayout>
      <ChamberPageComponent />
    </DashboardLayout>
  );
}