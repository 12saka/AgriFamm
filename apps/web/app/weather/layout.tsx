'use client';

import React from 'react';
import AppLayout from '../../components/layout/AppLayout';

export default function WeatherLayout({ children }: { children: React.ReactNode }) {
  return <AppLayout>{children}</AppLayout>;
}
