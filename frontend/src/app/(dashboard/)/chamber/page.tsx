'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ChamberPage } from '@/components/dashboard/ChamberPage';

export default function ChamberPage() {
  return (
    <DashboardLayout>
      <ChamberPage />
    </DashboardLayout>
  );
}