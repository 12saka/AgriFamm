'use client';

import React from 'react';
import { Tag, Edit2 } from 'lucide-react';

export interface ContextChipItem {
  label: string;
  value: string;
  onChangeRequested?: () => void;
}

export interface ContextChipsProps {
  items: ContextChipItem[];
  title?: string;
}

export const ContextChips: React.FC<ContextChipsProps> = ({ items, title = 'AUTO-PICKED CONTEXT' }) => {
  return (
    <div style={{ background: 'var(--bg-base)', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-subtle)', marginBottom: '1rem' }}>
      <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>
        {title}
      </span>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{item.label}:</span>
            <strong style={{ color: 'var(--color-primary-light)' }}>{item.value}</strong>
            {item.onChangeRequested && (
              <button
                type="button"
                onClick={item.onChangeRequested}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, marginLeft: '2px', display: 'inline-flex' }}
                title={`Change ${item.label}`}
              >
                <Edit2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
