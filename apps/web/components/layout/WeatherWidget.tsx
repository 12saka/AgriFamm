'use client';

import React from 'react';
import { Sun, CloudRain, Cloud, Umbrella } from 'lucide-react';
import Link from 'next/link';
import styles from './WeatherWidget.module.css';

interface WeatherWidgetProps {
  temp?: number;
  condition?: 'sunny' | 'cloudy' | 'rain';
  location?: string;
  rainProbability?: number;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  temp = 24,
  condition = 'sunny',
  location = 'Malibu Farm',
  rainProbability = 45,
}) => {
  const getIcon = () => {
    switch (condition) {
      case 'rain': return <CloudRain size={20} style={{ color: 'var(--color-info)' }} />;
      case 'cloudy': return <Cloud size={20} style={{ color: 'var(--text-muted)' }} />;
      case 'sunny': default: return <Sun size={20} style={{ color: 'var(--color-warning)' }} />;
    }
  };

  return (
    <Link href="/weather" className={styles.widget}>
      <div className={styles.icon}>
        {getIcon()}
      </div>
      <div className={styles.info}>
        <span className={styles.temp}>{temp}°C</span>
        <span className={styles.location}>{location}</span>
      </div>
      {rainProbability > 30 && (
        <div className={styles.rainBadge}>
          <Umbrella size={10} className={styles.rainBadgeIcon} />
          {rainProbability}%
        </div>
      )}
    </Link>
  );
};
