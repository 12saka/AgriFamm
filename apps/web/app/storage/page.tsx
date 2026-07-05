'use client';

import React from 'react';
import { Card } from '@farmerp/ui';
import { Package, Layers, Plus } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function StoragePage() {
  const storages = [
    { id: 'STR-01', name: 'Grain Silo #3', type: 'Silo', capacity: '300 Tons', unit: 'Tons', fillLevel: '71% (214 Tons Barley)', status: 'Active' },
    { id: 'STR-02', name: 'Cold Room #1', type: 'Cold Storage', capacity: '50 Tons', unit: 'Tons', fillLevel: '5% (2.5 Tons Seeds)', status: 'Active' },
    { id: 'STR-03', name: 'North Barn Warehouse', type: 'Warehouse', capacity: '500 Bags', unit: 'Bags', fillLevel: '10% (50 Bags)', status: 'Active' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Storage & Silo Facilities</h1>
          <p className={styles.subtitle}>Monitor grain silos, cold storage, warehouses, and barn capacities.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Package className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Storage Units</span>
            <h3 className={styles.statVal}>3 Facilities</h3>
            <span className={styles.statSub}>Silo, Cold & Warehouses</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Facility ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Total Capacity</th>
              <th>Current Fill Level</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {storages.map(s => (
              <tr key={s.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.type}</td>
                <td>{s.capacity}</td>
                <td style={{ fontWeight: '600', color: 'var(--color-primary-light)' }}>{s.fillLevel}</td>
                <td>
                  <span className={`${styles.badge} ${styles.badgeGreen}`}>
                    {s.status}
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
