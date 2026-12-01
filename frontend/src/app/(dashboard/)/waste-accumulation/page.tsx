'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { WasteAccumulationPage as WasteAccumulationPageComponent } from '@/components/dashboard/WasteAccumulationPage';

export default function WasteAccumulationPage() {
  return (
    <DashboardLayout>
      <WasteAccumulationPageComponent />
    </DashboardLayout>
  );
}