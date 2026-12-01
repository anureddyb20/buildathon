'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FiltersPage as FiltersPageComponent } from '@/components/dashboard/FiltersPage';

export default function FiltersPage() {
  return (
    <DashboardLayout>
      <FiltersPageComponent />
    </DashboardLayout>
  );
}