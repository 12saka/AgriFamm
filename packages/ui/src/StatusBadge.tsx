import React from 'react';
import styles from './StatusBadge.module.css';

export type StatusVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary' | 'error' | 'default';
export type StatusSize = 'sm' | 'md';

export interface StatusBadgeProps {
  status: StatusVariant;
  label: string;
  size?: StatusSize;
  withDot?: boolean;
}

export function StatusBadge({ status, label, size = 'sm', withDot = false }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[status]} ${styles[size]}`}>
      {withDot && <span className={styles.dot} />}
      {label}
    </span>
  );
}
