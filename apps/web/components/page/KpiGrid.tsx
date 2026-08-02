'use client';

import React from 'react';
import styles from './KpiGrid.module.css';

export interface KpiGridProps {
  children: React.ReactNode;
  columns?: number;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ children, columns }) => {
  const style = columns
    ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
    : undefined;

  return (
    <section className={styles.grid} style={style}>
      {children}
    </section>
  );
};
