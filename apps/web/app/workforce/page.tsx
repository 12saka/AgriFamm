'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@farmerp/ui';
import { Users, Shield, Plus, Phone, Calendar } from 'lucide-react';
import styles from '../livestock/livestock.module.css';

export default function WorkforcePage() {
  const [supervisorName, setSupervisorName] = useState('Timothy Kip');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      if (savedName) {
        setSupervisorName(savedName);
      }
    }
  }, []);

  const employees = [
    { id: 'WRK-001', name: supervisorName, role: 'Supervisor', phone: '+254 711 002 042', status: 'Active', assignment: 'Barn A Livestock & Fields Alpha' },
    { id: 'WRK-002', name: 'Grace Omwamba', role: 'Agronomist', phone: '+254 722 091 842', status: 'Active', assignment: 'Crops and Soil Labs' },
    { id: 'WRK-003', name: 'Jacob Mwangi', role: 'Tractor Driver', phone: '+254 733 902 110', status: 'Active', assignment: 'Machinery & Silo Logistics' },
    { id: 'WRK-004', name: 'Dr. Robert Vance', role: 'Veterinarian', phone: '+1 202 555 0142', status: 'Active', assignment: 'Part-time Vet Consultant' }
  ];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Workforce & Staff Allocation</h1>
          <p className={styles.subtitle}>Manage employee profiles, assign farm responsibilities, and log shift check-ins.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.addBtn} onClick={() => alert('New worker profile setup form.')}>
            <Plus className="w-4 h-4 mr-2" />
            <span>Add Employee</span>
          </button>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <div className={styles.statIconBox}><Users className="w-5 h-5 text-emerald-600" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Active Employees</span>
            <h3 className={styles.statVal}>{employees.length} Staff</h3>
            <span className={styles.statSub}>100% attendance rate</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#ecfdf5' }}><Shield className="w-5 h-5 text-emerald-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Roles Configured</span>
            <h3 className={styles.statVal}>3 Levels</h3>
            <span className={styles.statSub}>Supervisor, Agronomist, Drivers</span>
          </div>
        </Card>

        <Card className={styles.statCard}>
          <div className={styles.statIconBox} style={{ backgroundColor: '#fffbeb' }}><Calendar className="w-5 h-5 text-amber-500" /></div>
          <div className={styles.statContent}>
            <span className={styles.statLabel}>Active Shifts</span>
            <h3 className={styles.statVal}>2 Crews</h3>
            <span className={styles.statSub}>Day and Night schedule</span>
          </div>
        </Card>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Contact Phone</th>
              <th>Assignment</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id} className={styles.tableRow}>
                <td className={styles.boldCol}>{emp.id}</td>
                <td style={{ fontWeight: '600' }}>{emp.name}</td>
                <td>{emp.role}</td>
                <td>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    {emp.phone}
                  </span>
                </td>
                <td>{emp.assignment}</td>
                <td>
                  <span className={`${styles.badge} ${styles.badgeGreen}`}>
                    {emp.status}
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
