'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { WasteAccumulationPage } from '@/components/dashboard/WasteAccumulationPage';

export default function WasteAccumulationPage() {
  return (
    <DashboardLayout>
      <WasteAccumulationPage />
    </DashboardLayout>
  );
}