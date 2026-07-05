'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@farmerp/ui';
import { Compass, MapPin, Layers, Sprout, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import styles from '../livestock/livestock.module.css';

export default function FieldsPage() {
  const [farmSize, setFarmSize] = useState('127 Acres');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSize = localStorage.getItem('agrifamm_farm_size');
      if (savedSize) {
        setFarmSize(savedSize);
      }
    }
  }, []);

  const fields = [
    { id: 'FLD-ALPHA', name: 'North Field - Alpha', size: '45 Acres', coords: '36.3218° E, 0.2894° S', crop: 'Maize', soil: 'Clay Loam (pH 6.5)', drainage: 'High' },
    { id: 'FLD-BETA', name: 'East Valley Orchard - Beta', size: '22 Acres', coords: '36.3245° E, 0.2912° S', crop: 'Beans', soil: 'Organic Humus (pH 6.8)', drainage: 'Medium' },
    { id: 'FLD-GAMMA', name: 'Silo Hill - Gamma', size: '60 Acres', coords: '36.3190° E, 0.2861° S', crop: 'Barley', soil: 'Sandy Clay (pH 6.2)', drainage: 'Optimal' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Fields & Land Management</h1>
          <p className={styles.subtitle}>Geospatial mapping, drainage metrics, soil profiles, and crop rotation history.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Layers className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Land Area</span>
            <h3 className={styles.statVal}>{farmSize}</h3>
            <span className={styles.statSub}>3 Active Segments</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Sprout className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Cultivated Area</span>
            <h3 className={styles.statVal}>100%</h3>
            <span className={styles.statSub}>Active Growth Seasons</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Compass className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Average Soil pH</span>
            <h3 className={styles.statVal}>6.5</h3>
            <span className={styles.statSub}>Healthy acidity range</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Field ID</th>
              <th>Field Name</th>
              <th>Acreage</th>
              <th>GPS Coordinates</th>
              <th>Current Crop</th>
              <th>Soil Profile</th>
              <th>Drainage</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {fields.map(f => (
              <tr key={f.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{f.id}</td>
                <td>{f.name}</td>
                <td>{f.size}</td>
                <td className={styles.rfidText}>{f.coords}</td>
                <td>{f.crop}</td>
                <td>{f.soil}</td>
                <td>{f.drainage}</td>
                <td>
                  <Link href="/crops">
                    <button className={styles.rowActionBtn}>
                      Manage Crops <ArrowRight className="w-3.5 h-3.5 ml-1 inline" />
                    </button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
