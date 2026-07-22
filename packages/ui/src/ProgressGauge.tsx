import React from 'react';
import styles from './ProgressGauge.module.css';

export interface ProgressGaugeProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showPercentage?: boolean;
}

export function ProgressGauge({ value, size = 'md', label, showPercentage = true }: ProgressGaugeProps) {
  const normalizedValue = Math.min(100, Math.max(0, value));
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedValue / 100) * circumference;

  let colorClass = styles.success;
  if (normalizedValue < 30) colorClass = styles.danger;
  else if (normalizedValue <= 70) colorClass = styles.warning;

  return (
    <div className={`${styles.container} ${styles[size]}`}>
      <div className={styles.gaugeWrapper}>
        <svg className={styles.svg} viewBox="0 0 80 80">
          <circle
            className={styles.bgCircle}
            cx="40"
            cy="40"
            r={radius}
            strokeWidth="8"
          />
          <circle
            className={`${styles.progressCircle} ${colorClass}`}
            cx="40"
            cy="40"
            r={radius}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className={styles.centerContent}>
          {showPercentage && <span className={styles.percentage}>{Math.round(normalizedValue)}%</span>}
        </div>
      </div>
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
