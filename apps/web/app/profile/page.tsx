'use client';

import React from 'react';
import { 
  User, Shield, Activity, FileText, Settings, Briefcase
} from 'lucide-react';
import { 
  TabWorkspace, StatusBadge 
} from '@farmerp/ui';
import styles from './profile.module.css';

export default function ProfilePage() {
  const tabs = [
    {
      id: 'personal',
      label: 'Personal Details',
      icon: <User size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Update Profile</h3>
          <div className={styles.formGroup}>
            <label>Full Name</label>
            <input type="text" defaultValue="Timothy Kipsorem" />
          </div>
          <div className={styles.formGroup}>
            <label>Phone Number</label>
            <input type="tel" defaultValue="+254 700 000000" />
          </div>
          <div className={styles.formGroup}>
            <label>Emergency Contact</label>
            <input type="text" defaultValue="Jane Doe (+254 711 111111)" />
          </div>
          <button className={styles.actionButton}>Save Changes</button>
        </div>
      )
    },
    {
      id: 'role',
      label: 'Farm Role & Scope',
      icon: <Briefcase size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Assigned Responsibilities</h3>
          <p><strong>Primary Role:</strong> Chief Operating Officer & Owner</p>
          <p><strong>Permissions Level:</strong> Enterprise Admin</p>
          <div style={{ marginTop: '1rem' }}>
            <StatusBadge status="success" label="Certified Operator" />
          </div>
        </div>
      )
    },
    {
      id: 'security',
      label: 'Security & Logins',
      icon: <Shield size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Account Security</h3>
          <p>Manage your password and connected sessions.</p>
          <button className={styles.actionButton} style={{ marginTop: '1rem' }}>Change Password</button>
        </div>
      )
    },
    {
      id: 'activity',
      label: 'Activity & Performance',
      icon: <Activity size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3>Recent Actions</h3>
          <ul>
            <li>Approved Purchase Order #4592 - 2 hours ago</li>
            <li>Resolved Critical Alert ALT-8002 - 5 hours ago</li>
            <li>Generated Q1 Financial Report - Yesterday</li>
          </ul>
        </div>
      )
    },
    {
      id: 'docs',
      label: 'Certifications & Docs',
      icon: <FileText size={18} />,
      content: <div className={styles.settingsPanel}><h3>Uploaded Documents</h3><p>No documents uploaded yet.</p></div>
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: <Settings size={18} />,
      content: <div className={styles.settingsPanel}><h3>Display Theme</h3><p>Current: Auto (System Default)</p></div>
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.headerCard}>
        <div className={styles.avatar}>TK</div>
        <div className={styles.profileInfo}>
          <h1>Timothy Kipsorem</h1>
          <p><strong>Chief Operating Officer & Owner</strong> • Green Acres Farm</p>
          <p>timothy@agrifamm.local • +254 700 000000 • Nairobi, Kenya</p>
        </div>
      </div>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="personal" />
      </div>
    </div>
  );
}
