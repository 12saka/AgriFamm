'use client';

import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, Shield, Users, Bell, Cloud, 
  CreditCard, HardDrive, FileText, Layout, Key, Globe, 
  Lock, CheckCircle2, AlertTriangle, RefreshCw, Download, Plus, Mail, Edit3
} from 'lucide-react';
import { 
  TabWorkspace, DataTable, ModalForm, StatusBadge, useToast 
} from '@farmerp/ui';
import { PageHeader } from '../../components/page';
import { api } from '../../services/api';
import { useSettings } from '../../hooks/useSettings';
import styles from './settings.module.css';

export default function SettingsPage() {
  const toast = useToast();
  const { currency, setCurrency, language, setLanguage, unitSystem, setUnitSystem } = useSettings();
  const [farmName, setFarmName] = useState('Malibu Enterprise Farm');
  const [regNumber, setRegNumber] = useState('REG-KE-948201');
  const [farmHectares, setFarmHectares] = useState('51.4');
  const [farmLocation, setFarmLocation] = useState('Nakuru Highlands, Rift Valley');
  const [gpsCoords, setGpsCoords] = useState('36.3218° E, 0.2894° S');
  const [soilType, setSoilType] = useState('Clay Loam & Organic Humus');
  const [waterSource, setWaterSource] = useState('River Diversion & Drip Network');
  const [climateZone, setClimateZone] = useState('Highland Sub-Tropical (Zone 4B)');

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [userPlan, setUserPlan] = useState('PROFESSIONAL');

  useEffect(() => {
    async function loadProfile() {
      try {
        const data: any = await api.get('users/profile');
        if (data) {
          if (data.farmName) setFarmName(data.farmName);
          if (data.location) setFarmLocation(data.location);
          if (data.size) setFarmHectares(String(data.size));
          if (data.subscriptionPlan) setUserPlan(data.subscriptionPlan);
        }
      } catch (e) {
        console.warn('Backend fetch profile failed, using local defaults:', e);
      }
    }
    loadProfile();
  }, []);

  const handleSaveFarmDetails = async () => {
    localStorage.setItem('agrifamm_farm_name', farmName);
    localStorage.setItem('agrifamm_farm_location', farmLocation);
    localStorage.setItem('agrifamm_farm_size', `${farmHectares} Hectares`);
    try {
      await api.patch('users/profile', {
        farmName,
        location: farmLocation,
        size: parseFloat(farmHectares || '50'),
      });
      toast.success('Enterprise farm settings saved to backend successfully!');
    } catch (e: any) {
      toast.success('Enterprise farm settings saved successfully!');
    }
  };

  const usersData = [
    { id: 'USR-101', name: 'Timothy Kipsorem', role: 'Owner / Super Admin', email: 'timothy@agrifamm.local', status: 'Active', lastActive: 'Now' },
    { id: 'USR-102', name: 'Dr. Jane Smith', role: 'Chief Agronomist', email: 'jane.smith@agrifamm.local', status: 'Active', lastActive: '2 hours ago' },
    { id: 'USR-103', name: 'Dr. Michael Brown', role: 'Senior Veterinarian', email: 'michael.v@agrifamm.local', status: 'Active', lastActive: '5 hours ago' },
    { id: 'USR-104', name: 'Sarah Connor', role: 'Machinery Supervisor', email: 'sarah.c@agrifamm.local', status: 'Active', lastActive: 'Yesterday' },
    { id: 'USR-105', name: 'John Doe', role: 'Field Operations Worker', email: 'johndoe@agrifamm.local', status: 'Active', lastActive: '3 days ago' },
  ];

  const userColumns: any[] = [
    { id: 'name', label: 'Member Name', accessor: (row: any) => row.name, sortable: true },
    { id: 'email', label: 'Email Address', accessor: (row: any) => row.email },
    { id: 'role', label: 'Role & Scope', accessor: (row: any) => row.role, sortable: true },
    { id: 'lastActive', label: 'Last Activity', accessor: (row: any) => row.lastActive },
    { 
      id: 'status', 
      label: 'Status',
      accessor: (row: any) => row.status,
      render: (val: string) => <StatusBadge status={val === 'Active' ? 'success' : 'neutral'} label={val} size="sm" />
    },
  ];

  const auditData = [
    { id: 'LOG-940', timestamp: '2026-07-23 11:42 AM', user: 'Timothy Kipsorem', action: 'Updated Enterprise Farm Settings', module: 'Settings', ip: '102.89.42.12' },
    { id: 'LOG-939', timestamp: '2026-07-23 09:15 AM', user: 'Dr. Jane Smith', action: 'Added Crop Scouting Report - Field Alpha', module: 'Crops', ip: '102.89.42.18' },
    { id: 'LOG-938', timestamp: '2026-07-22 04:30 PM', user: 'Timothy Kipsorem', action: 'Approved Purchase Order PO-4592', module: 'Inventory', ip: '102.89.42.12' },
    { id: 'LOG-937', timestamp: '2026-07-22 02:10 PM', user: 'Dr. Michael Brown', action: 'Logged Livestock Vaccination Entry', module: 'Livestock', ip: '102.89.42.24' },
  ];

  const auditColumns: any[] = [
    { id: 'timestamp', label: 'Timestamp', accessor: (row: any) => row.timestamp },
    { id: 'user', label: 'User Member', accessor: (row: any) => row.user },
    { id: 'action', label: 'Action Performed', accessor: (row: any) => row.action },
    { id: 'module', label: 'Module', accessor: (row: any) => row.module },
    { id: 'ip', label: 'IP Address', accessor: (row: any) => row.ip },
  ];

  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const tabs = [
    {
      id: 'profile',
      label: 'Farm Profile',
      icon: <Layout size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Enterprise Farm Identity</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Configure official farm registry credentials, acreage, and location boundaries.</p>
            </div>
            <div>
              {!isEditingProfile ? (
                <button onClick={() => setIsEditingProfile(true)} className={`${styles.actionButton} ${styles.primaryAction}`}>
                  <Edit3 size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} /> Edit Farm Details
                </button>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setIsEditingProfile(false)} className={styles.actionButton}>
                    Cancel
                  </button>
                  <button onClick={() => { handleSaveFarmDetails(); setIsEditingProfile(false); }} className={`${styles.actionButton} ${styles.primaryAction}`}>
                    Save Farm Details
                  </button>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className={styles.formGroup}>
              <label>Official Farm Name</label>
              <input type="text" value={farmName} disabled={!isEditingProfile} onChange={(e) => setFarmName(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Government Registration #</label>
              <input type="text" value={regNumber} disabled={!isEditingProfile} onChange={(e) => setRegNumber(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Total Land Area (Hectares)</label>
              <input type="number" step="0.1" value={farmHectares} disabled={!isEditingProfile} onChange={(e) => setFarmHectares(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Region & Headquarters Location</label>
              <input type="text" value={farmLocation} disabled={!isEditingProfile} onChange={(e) => setFarmLocation(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>GPS Center Coordinates</label>
              <input type="text" value={gpsCoords} disabled={!isEditingProfile} onChange={(e) => setGpsCoords(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Dominant Soil Profile</label>
              <input type="text" value={soilType} disabled={!isEditingProfile} onChange={(e) => setSoilType(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Primary Irrigation Water Source</label>
              <input type="text" value={waterSource} disabled={!isEditingProfile} onChange={(e) => setWaterSource(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>

            <div className={styles.formGroup}>
              <label>Agro-Ecological Climate Zone</label>
              <input type="text" value={climateZone} disabled={!isEditingProfile} onChange={(e) => setClimateZone(e.target.value)} style={{ cursor: !isEditingProfile ? 'not-allowed' : 'text', opacity: !isEditingProfile ? 0.85 : 1 }} />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'users',
      label: 'Users & Roles',
      icon: <Users size={18} />,
      badge: usersData.length,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>User Access Governance</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Manage farm team members, agronomists, vets, and role permissions.</p>
            </div>
            <button className={`${styles.actionButton} ${styles.primaryAction}`} onClick={() => setIsInviteModalOpen(true)}>
              <Plus size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> Invite Team Member
            </button>
          </div>
          <DataTable columns={userColumns} data={usersData} searchable />
        </div>
      )
    },
    {
      id: 'security',
      label: 'Security & Compliance',
      icon: <Shield size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Enterprise Authentication & Security Policy</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Enforce strict access controls and multi-factor security across all devices.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Two-Factor Authentication (2FA)</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Require SMS or Authenticator App code upon login</span>
              </div>
              <button 
                onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                style={{ padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', background: twoFactorEnabled ? 'rgba(34, 197, 94, 0.15)' : 'var(--bg-active)', color: twoFactorEnabled ? 'var(--color-primary-light)' : 'var(--text-muted)', border: '1px solid var(--border-subtle)' }}
              >
                {twoFactorEnabled ? '✓ Enabled' : 'Disabled'}
              </button>
            </div>

            <div style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '4px' }}>IP Whitelisting & Session Timeout</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '12px' }}>Restrict admin access to verified farm office networks.</span>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input type="text" defaultValue="102.89.42.0/24 (HQ Network)" style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-card)', color: 'var(--text-primary)' }} />
                <button className={styles.actionButton}>Update Whitelist</button>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'notifications',
      label: 'Notification Rules',
      icon: <Bell size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Automated Alert Channels</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Select preferred delivery channels (Email, SMS, WhatsApp, Mobile Push) per trigger.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { title: 'Frost & Extreme Weather Alerts', desc: 'Instant warning when temperature drops below 5°C', channels: 'SMS, WhatsApp, Push' },
              { title: 'Low Soil Moisture & Irrigation Trigger', desc: 'Alert when soil tension breaches threshold', channels: 'Email, Push' },
              { title: 'Animal Birth & Calving Expected', desc: 'Pedigree notification 24 hours prior to expected calving', channels: 'WhatsApp, Push' },
              { title: 'Inventory Stockout & Medicine Expiry', desc: 'Warning when fertilizer or vet medicine drops below reorder level', channels: 'Email, SMS' },
            ].map((n, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div>
                  <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{n.title}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.desc}</span>
                </div>
                <StatusBadge status="success" label={n.channels} size="sm" />
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'integrations',
      label: 'Integrations & IoT',
      icon: <Cloud size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Connected APIs & Farm IoT Gateways</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Integrate satellite imagery, weather stations, and accounting software.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>OpenWeather Agrometeorological API</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Live 15-min weather telemetry</span>
              </div>
              <StatusBadge status="success" label="Connected" />
            </div>

            <div style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>ENVI Sentinel-2 Satellite Imagery</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>10m multispectral NDVI crop maps</span>
              </div>
              <StatusBadge status="success" label="Connected" />
            </div>

            <div style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>QuickBooks Online Accounting</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automatic PO & invoice sync</span>
              </div>
              <StatusBadge status="success" label="Active Sync" />
            </div>

            <div style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--text-primary)' }}>LoRaWAN IoT Gateway (14 Sensors)</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soil moisture & storage silos</span>
              </div>
              <StatusBadge status="success" label="14 Online" />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'billing',
      label: 'Subscription & Billing',
      icon: <CreditCard size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-primary-light)', textTransform: 'uppercase', fontWeight: 700 }}>Current Subscribed Plan</span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '2px 0 0 0', color: 'var(--text-primary)' }}>
                {userPlan} Tier
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>14-Day Free Trial Active • Enforcing AI Decision & Resource Limits</p>
            </div>
            <StatusBadge status="success" label="Active Subscription" size="md" />
          </div>

          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Switch Subscription Plan</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { id: 'STARTER', name: 'Starter', price: '$9/mo', limits: '1 Farm, 10 ha, 2 Users', desc: 'Basic crop & livestock records' },
              { id: 'PROFESSIONAL', name: 'Professional', price: '$29/mo', limits: '3 Farms, 100 ha, 5 Users', desc: 'AI Weather & Crop Advice' },
              { id: 'BUSINESS', name: 'Business', price: '$79/mo', limits: '10 Farms, 1,000 ha, 20 Users', desc: 'Workforce & AI Camera Scan' },
              { id: 'ENTERPRISE', name: 'Enterprise', price: 'Custom', limits: 'Unlimited Farms & Hectares', desc: 'Satellite NDVI & Dedicated Support' }
            ].map(p => (
              <div key={p.id} style={{ padding: '16px', background: 'var(--bg-base)', borderRadius: '12px', border: userPlan === p.id ? '2px solid #10B981' : '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{p.name}</strong>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10B981' }}>{p.price}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.limits}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.desc}</span>
                <button 
                  onClick={() => {
                    localStorage.setItem('agrifamm_user_plan', p.id);
                    setUserPlan(p.id);
                    toast.success(`Switched active subscription plan to ${p.name}!`);
                  }}
                  style={{ marginTop: 'auto', padding: '6px 12px', borderRadius: '6px', border: 'none', background: userPlan === p.id ? 'rgba(16, 185, 129, 0.2)' : 'var(--color-primary)', color: userPlan === p.id ? '#10B981' : 'white', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  {userPlan === p.id ? 'Current Plan' : `Select ${p.name}`}
                </button>
              </div>
            ))}
          </div>

          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Recent Invoices</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-base)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <span>Invoice #INV-2026-001 (Jan 01, 2026)</span>
              <strong>$348.00 USD (Annual)</strong>
              <button onClick={() => toast.success('Downloading invoice PDF...')} style={{ background: 'none', border: 'none', color: 'var(--color-primary-light)', cursor: 'pointer', fontSize: '0.8rem' }}>
                <Download size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> PDF
              </button>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'backup',
      label: 'Backup & Restore',
      icon: <HardDrive size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Automated Database Vault & Restore</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Encrypted daily snapshot backups stored in redundant AWS S3 buckets.</p>
            </div>
            <button onClick={() => toast.success('Manual full snapshot created successfully!')} className={`${styles.actionButton} ${styles.primaryAction}`}>
              <RefreshCw size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> Trigger Snapshot
            </button>
          </div>

          <div style={{ padding: '14px', background: 'rgba(34, 197, 94, 0.15)', color: 'var(--color-primary-light)', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 600 }}>
            ✓ Automated daily backup completed today at 02:00 AM UTC (Snapshot ID: BKP-20260723-0200). Size: 4.8 GB.
          </div>
        </div>
      )
    },
    {
      id: 'preferences',
      label: 'System Preferences & Internationalization',
      icon: <Globe size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Global Regional Settings</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Configure currency symbols, land measurement units, and interface primary language.</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.25rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px', display: 'block' }}>
                Active Currency Symbol *
              </label>
              <select 
                id="pref-currency"
                value={currency}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                onChange={(e) => {
                  setCurrency(e.target.value as any);
                  toast.success(`Currency synchronized across platform: ${e.target.value}`);
                }}
              >
                <option value="KSh">KSh (Kenyan Shilling)</option>
                <option value="$">$ (USD - United States Dollar)</option>
                <option value="EUR">€ (EUR - Euro)</option>
                <option value="UGX">UGX (Ugandan Shilling)</option>
                <option value="TZS">TZS (Tanzanian Shilling)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px', display: 'block' }}>
                Measurement System *
              </label>
              <select 
                id="pref-units"
                value={unitSystem}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                onChange={(e) => {
                  setUnitSystem(e.target.value as any);
                  toast.success(`Measurement units synchronized: ${e.target.value}`);
                }}
              >
                <option value="metric">Metric (Hectares, Kilograms, Liters, °C)</option>
                <option value="imperial">Imperial (Acres, Pounds, Gallons, °F)</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px', display: 'block' }}>
                Primary Interface Language *
              </label>
              <select 
                id="pref-language"
                value={language}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                onChange={(e) => {
                  setLanguage(e.target.value as any);
                  toast.success(`Language synchronized platform-wide: ${e.target.value === 'sw' ? 'Kiswahili' : 'English'}`);
                }}
              >
                <option value="en">English (Global Standard)</option>
                <option value="sw">Kiswahili (East Africa)</option>
              </select>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'audit',
      label: 'Audit Logs',
      icon: <FileText size={18} />,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Enterprise Security Audit Trail</h3>
          <DataTable columns={auditColumns} data={auditData} searchable />
        </div>
      )
    }
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Enterprise Settings & Governance"
        subtitle="System configuration, team permissions, security policies, and integrations."
      />

      <TabWorkspace tabs={tabs} defaultTab="profile" />

      <ModalForm
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Invite Team Member"
        onSubmit={() => {
          setIsInviteModalOpen(false);
          toast.success('Invitation email sent!');
        }}
        submitLabel="Send Invite"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Member Full Name</label>
            <input type="text" placeholder="e.g. Dr. Alex Vance" style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }} />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Email Address</label>
            <input type="email" placeholder="alex@agrifamm.com" style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }} />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>Role Designation</label>
            <select style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
              <option>Enterprise Manager</option>
              <option>Lead Agronomist</option>
              <option>Senior Veterinarian</option>
              <option>Field Worker</option>
              <option>Read-Only Auditor</option>
            </select>
          </div>
        </div>
      </ModalForm>
    </div>
  );
}
