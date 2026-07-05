'use client';

import React from 'react';
import { Card } from '@farmerp/ui';
import { Package, AlertTriangle, RefreshCw, BarChart2, Plus } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function InventoryPage() {
  const inventoryItems = [
    { id: 'INV-048', name: 'Certified Maize Seeds', category: 'Seeds', quantity: '45 Bags', value: '$2,450', reorder: '10 Bags', status: 'In Stock', expiry: '2027-02-12' },
    { id: 'INV-112', name: 'DAP Fertilizer (N-P-K)', category: 'Fertilizer', quantity: '3 Tons', value: '$3,150', reorder: '5 Tons', status: 'Low Stock', expiry: '2028-09-30' },
    { id: 'INV-802', name: 'Concentrated Cattle Feed Rations', category: 'Feed', quantity: '1.2 Tons', value: '$840', reorder: '2 Tons', status: 'Low Stock', expiry: '2026-10-15' },
    { id: 'INV-401', name: 'Coragen Insecticide (Pesticide)', category: 'Chemicals', quantity: '24 Bottles', value: '$1,200', reorder: '5 Bottles', status: 'In Stock', expiry: '2027-05-18' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Inventory & Stock Audit</h1>
          <p className={styles.subtitle}>Track seed lots, fertilizers, feeds, veterinary pharmaceuticals, and parts with low stock thresholds.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.addBtn} onClick={() => alert('New inventory batch registration.')}>
            <Plus className="w-4 h-4 mr-2" />
            <span>Procure Stock</span>
          </button>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Package className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Stored Item Types</span>
            <h3 className={styles.statVal}>42 Products</h3>
            <span className={styles.statSub}>9 Warehouses & Silos</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#fef2f2' }}><AlertTriangle className="w-5 h-5 text-rose-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Low Stock Warnings</span>
            <h3 className={styles.statVal} style={{ color: 'var(--color-danger)' }}>2 Items</h3>
            <span className={styles.statSub}>Reorder limits crossed</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#f5f3ff' }}><BarChart2 className="w-5 h-5 text-purple-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Inventory Value</span>
            <h3 className={styles.statVal}>$7,640</h3>
            <span className={styles.statSub}>Valued on cost-basis</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Item ID</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Current Quantity</th>
              <th>Asset Value</th>
              <th>Reorder Limit</th>
              <th>Expiry Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {inventoryItems.map(item => (
              <tr key={item.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.quantity}</td>
                <td>{item.value}</td>
                <td>{item.reorder}</td>
                <td>{item.expiry}</td>
                <td>
                  <span className={`${styles.badge} ${
                    item.status === 'In Stock' ? styles.badgeGreen : styles.badgeRed
                  }`}>
                    {item.status}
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
