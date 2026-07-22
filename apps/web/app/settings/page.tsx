'use client';

import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, Shield, Users, Bell, Cloud, 
  CreditCard, HardDrive, FileText, Layout, Key
} from 'lucide-react';
import { 
  TabWorkspace, DataTable, ModalForm, StatusBadge 
} from '@farmerp/ui';
import styles from './settings.module.css';

export default function SettingsPage() {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const usersData = Array.from({ length: 15 }).map((_, i) => ({
    id: `USR-${100 + i}`,
    name: `User ${i + 1}`,
    role: ['Owner', 'Manager', 'Agronomist', 'Worker'][i % 4],
    email: `user${i+1}@agrifamm.local`,
    status: i % 5 === 0 ? 'Inactive' : 'Active',
  }));

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { 
      key: 'status', 
      label: 'Status',
      render: (val: string) => <StatusBadge status={val === 'Active' ? 'success' : 'default'} label={val} />
    },
  ];

  const tabs = [
    {
      id: 'profile',
      label: 'Farm Profile',
      icon: <Layout size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Farm Details</h3>
          <div className={styles.formGroup}>
            <label>Farm Name</label>
            <input type="text" defaultValue="Green Acres Farm" />
          </div>
          <div className={styles.formGroup}>
            <label>Registration Number</label>
            <input type="text" defaultValue="REG-2023-8947" />
          </div>
          <div className={styles.formGroup}>
            <label>Total Hectares</label>
            <input type="number" defaultValue="1200" />
          </div>
          <button className={`${styles.actionButton} ${styles.primaryAction}`}>Save Changes</button>
        </div>
      )
    },
    {
      id: 'users',
      label: 'Users & Roles',
      icon: <Users size={18} />,
      badge: 15,
      content: (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
            <button className={`${styles.actionButton} ${styles.primaryAction}`} onClick={() => setIsInviteModalOpen(true)}>
              + Invite User
            </button>
          </div>
          <DataTable columns={userColumns} data={usersData} searchable />
        </div>
      )
    },
    {
      id: 'security',
      label: 'Security',
      icon: <Shield size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Two-Factor Authentication (2FA)</h3>
          <p>Protect your enterprise workspace with two-factor authentication.</p>
          <button className={styles.actionButton}>Enable 2FA</button>
        </div>
      )
    },
    {
      id: 'notifications',
      label: 'Notification Rules',
      icon: <Bell size={18} />,
      content: <div className={styles.settingsPanel}><h3>Channel Toggles</h3><p>Configure Email, SMS, WhatsApp triggers.</p></div>
    },
    {
      id: 'integrations',
      label: 'Integrations',
      icon: <Cloud size={18} />,
      content: <div className={styles.settingsPanel}><h3>Connected Apps</h3><p>Weather APIs, Satellite Data, QuickBooks.</p></div>
    },
    {
      id: 'billing',
      label: 'Subscription & Billing',
      icon: <CreditCard size={18} />,
      content: <div className={styles.settingsPanel}><h3>Current Plan: Enterprise Tier</h3><p>Active until 2025.</p></div>
    },
    {
      id: 'backup',
      label: 'Backup & Restore',
      icon: <HardDrive size={18} />,
      content: <div className={styles.settingsPanel}><h3>System Backups</h3><p>Last backup: Today at 02:00 AM.</p><button className={styles.actionButton}>Trigger Manual Backup</button></div>
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: <FileText size={18} />,
      content: <DataTable columns={[{id: 'action', label: 'Action', accessor: (r: any) => r.action}, {id: 'time', label: 'Time', accessor: (r: any) => r.time}]} data={[{action: 'Login', time: '10:00 AM'}]} />
    },
    {
      id: 'apikeys',
      label: 'API Keys & Webhooks',
      icon: <Key size={18} />,
      content: <div className={styles.settingsPanel}><h3>Developer API Tokens</h3><button className={styles.actionButton}>Generate Token</button></div>
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Enterprise Settings</h1>
          <p className={styles.headerSubtitle}>Complete Configuration Workspace</p>
        </div>
        <div className={styles.headerActions}>
          <button className={`${styles.actionButton} ${styles.primaryAction}`}>
            <SettingsIcon size={18} /> Apply Configuration
          </button>
        </div>
      </header>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="profile" />
      </div>

      <ModalForm 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite New User"
        onSubmit={() => setIsInviteModalOpen(false)}
        submitLabel="Send Invite"
      >
        <p>Enter email and assign role for the new enterprise member.</p>
      </ModalForm>
    </div>
  );
}
