'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CameraPage } from '@/components/camera/CameraPage';

export default function CameraPage() {
  return (
    <DashboardLayout>
      <CameraPage />
    </DashboardLayout>
  );
}