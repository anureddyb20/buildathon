'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MechanicalPage as MechanicalPageComponent } from '@/components/mechanical/MechanicalPage';

export default function MechanicalPage() {
  return (
    <DashboardLayout>
      <MechanicalPageComponent />
    </DashboardLayout>
  );
}