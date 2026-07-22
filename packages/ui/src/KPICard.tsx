import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import styles from './KPICard.module.css';

export interface KPICardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  trend?: {
    value: number | string;
    direction?: 'up' | 'down';
    isPositive?: boolean;
    label?: string;
  };
  sparklineData?: number[];
  className?: string;
}

export function KPICard({ icon, title, value, trend, sparklineData, className = '' }: KPICardProps) {
  const isUp = trend?.direction ? trend.direction === 'up' : trend?.isPositive ?? true;

  return (
    <div className={`${styles.card} ${className}`}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>{icon}</div>
        {sparklineData && (
          <div className={styles.sparkline}>
            {sparklineData.slice(0, 7).map((val, i) => (
              <div 
                key={i} 
                className={styles.bar} 
                style={{ height: `${Math.max(10, Math.min(100, val))}%` }} 
              />
            ))}
          </div>
        )}
      </div>
      <div className={styles.content}>
        <p className={styles.title}>{title}</p>
        <div className={styles.valueRow}>
          <span className={styles.value}>{value}</span>
          {trend && (
            <div className={`${styles.trend} ${isUp ? styles.trendUp : styles.trendDown}`}>
              {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{typeof trend.value === 'number' ? `${Math.abs(trend.value)}%` : trend.value}</span>
              {trend.label && <span style={{ opacity: 0.8, fontSize: '0.75rem', marginLeft: '4px' }}>{trend.label}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
