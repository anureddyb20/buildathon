'use client';

import React from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MechanicalPage } from '@/components/mechanical/MechanicalPage';

export default function MechanicalPage() {
  return (
    <DashboardLayout>
      <MechanicalPage />
    </DashboardLayout>
  );
}