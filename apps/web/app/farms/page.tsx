'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@farmerp/ui';
import { Building } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function FarmsPage() {
  const [farmName, setFarmName] = useState('Green Valley Farm');
  const [farmerName, setFarmerName] = useState('Timothy Kip');
  const [farmSize, setFarmSize] = useState('127 Hectares');
  const [location, setLocation] = useState('Nakuru County, Kenya');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFarm = localStorage.getItem('agrifamm_farm_name');
      const savedOwner = localStorage.getItem('agrifamm_farmer_name');
      const savedSize = localStorage.getItem('agrifamm_farm_size');
      const savedLoc = localStorage.getItem('agrifamm_location');
      
      if (savedFarm) setFarmName(savedFarm);
      if (savedOwner) setFarmerName(savedOwner);
      if (savedSize) setFarmSize(savedSize);
      if (savedLoc) setLocation(savedLoc);
    }
  }, []);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Farms Overview</h1>
          <p className={styles.subtitle}>Manage your agricultural plots, commercial headquarters, and associated fields.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Building className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Active Farm plots</span>
            <h3 className={styles.statVal}>1 Location</h3>
            <span className={styles.statSub}>{farmName}</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard} style={{ padding: '24px' }}>
        <h3 className={styles.cardHeaderTitle}>{farmName} Headquarters</h3>
        <p className={styles.cardSubText}>Primary operational farm registered in {location}.</p>
        <div className={styles.detailsGrid} style={{ maxWidth: '400px' }}>
          <div className={styles.detailRow}><span>Owner Registered:</span> <strong>{farmerName}</strong></div>
          <div className={styles.detailRow}><span>Size / Area:</span> <strong>{farmSize}</strong></div>
          <div className={styles.detailRow}><span>Operational Status:</span> <strong>Active</strong></div>
        </div>
      </section>
    </div>
  );
}
