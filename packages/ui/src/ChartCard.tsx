import React from 'react';
import styles from './ChartCard.module.css';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  children: React.ReactNode;
  legend?: React.ReactNode;
}

export function ChartCard({ title, subtitle, viewAllHref, children, legend }: ChartCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {viewAllHref && (
          <a href={viewAllHref} className={styles.viewAll}>
            View All
          </a>
        )}
      </div>
      <div className={styles.body}>{children}</div>
      {legend && <div className={styles.legend}>{legend}</div>}
    </div>
  );
}
