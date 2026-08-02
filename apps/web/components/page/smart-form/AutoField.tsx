'use client';

import React from 'react';

export interface AutoFieldProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export const AutoField: React.FC<AutoFieldProps> = ({ label, value, highlight = false }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', background: 'var(--bg-base)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{label}</span>
      <strong style={{ fontSize: '0.85rem', color: highlight ? 'var(--color-primary-light)' : 'var(--text-primary)' }}>{value}</strong>
    </div>
  );
};
