'use client';

import React from 'react';
import styles from './PageHeader.module.css';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  primaryAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  };
  secondaryActions?: Array<{
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  }>;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  primaryAction,
  secondaryActions,
  children,
}) => {
  return (
    <header className={styles.header}>
      <div className={styles.titleGroup}>
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{title}</h1>
          {badge && <div>{badge}</div>}
        </div>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>

      <div className={styles.actions}>
        {secondaryActions?.map((action, idx) => (
          <button key={idx} className={styles.secondaryBtn} onClick={action.onClick}>
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
        {primaryAction && (
          <button className={styles.primaryBtn} onClick={primaryAction.onClick}>
            {primaryAction.icon}
            <span>{primaryAction.label}</span>
          </button>
        )}
        {children}
      </div>
    </header>
  );
};
