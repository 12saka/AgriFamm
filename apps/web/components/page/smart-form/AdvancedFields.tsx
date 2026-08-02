'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sliders } from 'lucide-react';

export interface AdvancedFieldsProps {
  title?: string;
  children: React.ReactNode;
}

export const AdvancedFields: React.FC<AdvancedFieldsProps> = ({ title = 'Advanced & Overrides Section', children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ border: '1px solid var(--border-subtle)', borderRadius: '10px', overflow: 'hidden', marginTop: '8px' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 14px',
          background: 'var(--bg-base)',
          border: 'none',
          color: 'var(--text-secondary)',
          fontSize: '0.8rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Sliders size={14} style={{ color: 'var(--text-muted)' }} />
          {title}
        </span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {isOpen && (
        <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '12px', background: 'var(--bg-surface)' }}>
          {children}
        </div>
      )}
    </div>
  );
};
