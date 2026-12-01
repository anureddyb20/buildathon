'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsPage as SettingsPageComponent } from '@/components/dashboard/SettingsPage';

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <SettingsPageComponent />
    </DashboardLayout>
  );
}