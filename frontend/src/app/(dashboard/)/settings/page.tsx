'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsPage } from '@/components/dashboard/SettingsPage';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <SettingsPage />
    </DashboardLayout>
  );
}