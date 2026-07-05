'use client';

import React from 'react';
import { Card } from '@farmerp/ui';
import { DollarSign, TrendingUp, TrendingDown, FileSpreadsheet, Plus } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function FinancePage() {
  const transactions = [
    { id: 'TX-902', type: 'Income', category: 'Crop Sales', amount: '+$54,000', date: '2026-07-04', desc: 'Sold 180 Tons Maize to National Cereals Board' },
    { id: 'TX-891', type: 'Expense', category: 'Supplies', amount: '-$3,150', date: '2026-05-12', desc: 'Procured 4.5 Tons NPK Fertilizers (INV-112)' },
    { id: 'TX-852', type: 'Expense', category: 'Labor Costs', amount: '-$2,400', date: '2026-06-30', desc: 'June Payroll for workforce hands' },
    { id: 'TX-804', type: 'Expense', category: 'Supplies', amount: '-$1,850', date: '2022-04-12', desc: 'Purchased Jersey Dairy Cow CK-8942' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Finance & General Ledger</h1>
          <p className={styles.subtitle}>Track operational margins, crop sales, supply purchase records, payrolls, and seasonal ROI ratios.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.exportBtn}>
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            <span>Generate P&L</span>
          </button>
          <button className={styles.addBtn} onClick={() => alert('New cash transaction entry.')}>
            <Plus className="w-4 h-4 mr-2" />
            <span>Record Transaction</span>
          </button>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><DollarSign className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Net Operational Balance</span>
            <h3 className={styles.statVal}>+$46,600</h3>
            <span className={styles.statSub}>For Season A 2026</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#ecfdf5' }}><TrendingUp className="w-5 h-5 text-emerald-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Income</span>
            <h3 className={styles.statVal} style={{ color: 'var(--color-primary-light)' }}>$54,000</h3>
            <span className={styles.statSub}>Mainly crop/dairy sales</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#fef2f2' }}><TrendingDown className="w-5 h-5 text-rose-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Total Expenses</span>
            <h3 className={styles.statVal} style={{ color: 'var(--color-danger)' }}>$7,400</h3>
            <span className={styles.statSub}>Inputs, labor, purchases</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Date</th>
              <th>Type</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{tx.id}</td>
                <td>{tx.date}</td>
                <td>
                  <span className={`${styles.badge} ${
                    tx.type === 'Income' ? styles.badgeGreen : styles.badgeRed
                  }`}>
                    {tx.type}
                  </span>
                </td>
                <td>{tx.category}</td>
                <td>{tx.desc}</td>
                <td className={tx.type === 'Income' ? styles.boldCol : ''} style={{ color: tx.type === 'Income' ? 'var(--color-primary-light)' : 'var(--color-danger)' }}>
                  {tx.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
