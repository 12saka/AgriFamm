'use client';

import React from 'react';
import { Card } from '@farmerp/ui';
import { CloudRain, Sun, Thermometer, Wind, RefreshCw } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function WeatherPage() {
  const forecasts = [
    { day: 'Monday', temp: '24°C', condition: 'Sunny', wind: '12 km/h', humidity: '55%', pop: '5%', advice: 'Ideal for chemical spraying & field sowing' },
    { day: 'Tuesday', temp: '22°C', condition: 'Partly Cloudy', wind: '14 km/h', humidity: '62%', pop: '10%', advice: 'Favorable growth weather' },
    { day: 'Wednesday', temp: '19°C', condition: 'Light Rain Shower', wind: '18 km/h', humidity: '80%', pop: '75%', advice: 'Suspend active irrigation; natural watering' },
    { day: 'Thursday', temp: '21°C', condition: 'Thunderstorms', wind: '22 km/h', humidity: '85%', pop: '90%', advice: 'Lock down silos and secure machinery storage' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Weather & Micro-Climate Control</h1>
          <p className={styles.subtitle}>Real-time weather station metrics, precipitation probability, and smart irrigation recommendations.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.exportBtn} onClick={() => alert('Syncing local weather station telemetry...')}>
            <RefreshCw className="w-4 h-4 mr-2" />
            <span>Sync Station</span>
          </button>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Thermometer className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Current Temperature</span>
            <h3 className={styles.statVal}>24.5 °C</h3>
            <span className={styles.statSub}>High 26°C / Low 14°C</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#eff6ff' }}><CloudRain className="w-5 h-5 text-blue-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Soil Moisture Index</span>
            <h3 className={styles.statVal} style={{ color: '#2563eb' }}>28.4%</h3>
            <span className={styles.statSub}>Sensor logged in Zone A</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#fffbeb' }}><Wind className="w-5 h-5 text-amber-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Wind Speed</span>
            <h3 className={styles.statVal} style={{ color: '#d97706' }}>12 km/h</h3>
            <span className={styles.statSub}>Direction: ENE</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Forecast Day</th>
              <th>Temperature</th>
              <th>Wind</th>
              <th>Humidity</th>
              <th>Rain Prob. (%)</th>
              <th>Agricultural Spraying & Irrigation Advice</th>
            </tr>
          </thead>
          <tbody>
            {forecasts.map((f, idx) => (
              <tr key={idx} className={styles.tableRow}>
                <td className={styles.boldCol}>{f.day}</td>
                <td>{f.temp}</td>
                <td>{f.wind}</td>
                <td>{f.humidity}</td>
                <td>{f.pop}</td>
                <td style={{ fontWeight: '500', color: f.pop.includes('75%') || f.pop.includes('90%') ? 'var(--color-danger)' : 'var(--color-primary-light)' }}>
                  {f.advice}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
