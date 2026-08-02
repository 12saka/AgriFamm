'use client';

import React from 'react';
import { DetailDrawer } from '@farmerp/ui';

export interface CreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  onSubmit: () => void;
  submitLabel?: string;
  isSubmitting?: boolean;
  children: React.ReactNode;
}

export const CreateDrawer: React.FC<CreateDrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  onSubmit,
  submitLabel = 'Save Record',
  isSubmitting = false,
  children,
}) => {
  return (
    <DetailDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', width: '100%' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting}
            style={{ padding: '8px 20px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem', opacity: isSubmitting ? 0.7 : 1 }}
          >
            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {subtitle && (
          <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </DetailDrawer>
  );
};
