'use client';

import React from 'react';
import { Card } from '@farmerp/ui';
import { Settings, Shield, Plus, Calendar } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function EquipmentPage() {
  const machinery = [
    { id: 'EQP-101', name: 'John Deere 6120M Tractor', type: 'Tractor', status: 'Available', lastService: '2026-03-15', nextService: '2026-09-15' },
    { id: 'EQP-102', name: 'Fendt 724 Vario Tractor', type: 'Tractor', status: 'Available', lastService: '2026-04-10', nextService: '2026-10-10' },
    { id: 'EQP-302', name: 'Claas Lexion 8600 Harvester', type: 'Harvester', status: 'Maintenance', lastService: '2026-06-20', nextService: '2026-12-20' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Equipment & Machinery Registry</h1>
          <p className={styles.subtitle}>Track tractor availability, harvesters, implements, and service schedules.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Settings className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Machinery Count</span>
            <h3 className={styles.statVal}>3 Units</h3>
            <span className={styles.statSub}>Tractors & Harvester</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Equipment ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Last Service</th>
              <th>Next Service</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {machinery.map(m => (
              <tr key={m.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{m.id}</td>
                <td>{m.name}</td>
                <td>{m.type}</td>
                <td>{m.lastService}</td>
                <td>{m.nextService}</td>
                <td>
                  <span className={`${styles.badge} ${
                    m.status === 'Available' ? styles.badgeGreen : styles.badgeYellow
                  }`}>
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
