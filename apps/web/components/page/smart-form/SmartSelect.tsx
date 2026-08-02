'use client';

import React from 'react';

export interface SmartSelectOption {
  value: string;
  label: string;
  metaText?: string;
  badgeText?: string;
}

export interface SmartSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SmartSelectOption[];
  placeholder?: string;
}

export const SmartSelect: React.FC<SmartSelectProps> = ({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = 'Select item...',
}) => {
  const selectedOption = options.find(o => o.value === value);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
      <label htmlFor={id} style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' }}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '0.65rem 0.85rem',
          borderRadius: '8px',
          border: '1px solid var(--border-subtle)',
          background: 'var(--bg-base)',
          color: 'var(--text-primary)',
          fontSize: '0.85rem',
          fontWeight: 600,
          outline: 'none',
          cursor: 'pointer',
        }}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>
            {opt.label} {opt.metaText ? `• ${opt.metaText}` : ''}
          </option>
        ))}
      </select>
      {selectedOption?.metaText && (
        <span style={{ fontSize: '0.72rem', color: 'var(--color-primary-light)', fontWeight: 600, marginTop: '2px' }}>
          ✓ {selectedOption.metaText} {selectedOption.badgeText ? `(${selectedOption.badgeText})` : ''}
        </span>
      )}
    </div>
  );
};
