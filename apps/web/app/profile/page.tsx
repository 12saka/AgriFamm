'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, Shield, Activity, FileText, Settings, Briefcase, Camera, Check, 
  Lock, Smartphone, Laptop, Download, Upload, AlertCircle, Award, KeyRound
} from 'lucide-react';
import { 
  TabWorkspace, StatusBadge, useToast 
} from '@farmerp/ui';
import styles from './profile.module.css';

export default function ProfilePage() {
  const toast = useToast();
  const [fullName, setFullName] = useState('Timothy Kipsorem');
  const [title, setTitle] = useState('Chief Operating Officer & Owner');
  const [email, setEmail] = useState('timothy@agrifamm.local');
  const [phone, setPhone] = useState('+254 700 000000');
  const [location, setLocation] = useState('Nairobi, Kenya');
  const [emergencyContact, setEmergencyContact] = useState('Jane Doe (+254 711 111111)');
  const [bio, setBio] = useState('Agricultural engineer and farm owner overseeing multi-enterprise crop cultivation, dairy operations, and commercial farm logistics.');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Password state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      const savedAvatar = localStorage.getItem('agrifamm_user_avatar');
      const savedEmail = localStorage.getItem('agrifamm_user_email');
      const savedPhone = localStorage.getItem('agrifamm_user_phone');
      
      if (savedName) setFullName(savedName);
      if (savedAvatar) setAvatarUrl(savedAvatar);
      if (savedEmail) setEmail(savedEmail);
      if (savedPhone) setPhone(savedPhone);
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarUrl(result);
        localStorage.setItem('agrifamm_user_avatar', result);
        window.dispatchEvent(new Event('agrifamm_profile_updated'));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    localStorage.setItem('agrifamm_farmer_name', fullName);
    localStorage.setItem('agrifamm_user_email', email);
    localStorage.setItem('agrifamm_user_phone', phone);
    window.dispatchEvent(new Event('agrifamm_profile_updated'));
    toast.success('Profile details saved successfully across AgriSmart!');
  };

  const tabs = [
    {
      id: 'personal',
      label: 'Personal Details',
      icon: <User size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Personal Profile</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Update your personal identity, contact channels, and avatar image.</p>
            </div>
            <button onClick={handleSaveProfile} className={styles.actionButton}>
              Save Profile
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
              <label style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '8px', display: 'block', color: 'var(--text-primary)' }}>Profile Photo / Avatar</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: 'var(--color-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.5rem', overflow: 'hidden', border: '2px solid var(--border-subtle)' }}>
                  {avatarUrl ? <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : fullName.charAt(0).toUpperCase()}
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--bg-base)', border: '1px solid var(--border-subtle)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  <Camera size={16} /> Upload Photo
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
                {avatarUrl && (
                  <button onClick={() => { localStorage.removeItem('agrifamm_user_avatar'); setAvatarUrl(null); window.dispatchEvent(new Event('agrifamm_profile_updated')); }} style={{ background: 'none', border: 'none', color: 'var(--color-danger)', fontSize: '0.875rem', cursor: 'pointer' }}>
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Full Name</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>Professional Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>Phone Number</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>Location / Headquarters</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>

            <div className={styles.formGroup}>
              <label>Emergency Contact</label>
              <input type="text" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} />
            </div>

            <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
              <label>Executive Bio / Overview</label>
              <textarea 
                rows={3} 
                value={bio} 
                onChange={(e) => setBio(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border-subtle)', borderRadius: '8px', background: 'var(--bg-base)', color: 'var(--text-primary)', fontFamily: 'inherit' }}
              />
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'role',
      label: 'Farm Role & Scope',
      icon: <Briefcase size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Enterprise Governance & Authority</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Role Designation</span>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '4px 0 0 0', color: 'var(--text-primary)' }}>{title}</h4>
            </div>
            <div style={{ background: 'var(--bg-base)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Access Permission Level</span>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '4px 0 0 0', color: 'var(--color-primary)' }}>Super Administrator / Owner</h4>
            </div>
          </div>

          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Managed Modules & Departments</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '2rem' }}>
            <StatusBadge status="success" label="Crop Cultivation & Agronomy" size="md" />
            <StatusBadge status="success" label="Livestock & Dairy Management" size="md" />
            <StatusBadge status="success" label="Storage & Silos Telemetry" size="md" />
            <StatusBadge status="success" label="Equipment & Fleet Operations" size="md" />
            <StatusBadge status="success" label="Finance, Payroll & Invoicing" size="md" />
            <StatusBadge status="success" label="Workforce & Labor Scheduling" size="md" />
          </div>

          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-primary)' }}>Active Licenses & Certifications</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-base)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Award className="text-emerald-500" size={20} />
                <div>
                  <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Certified Agronomist License (ISO-AGRI-9001)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Issued by Kenya Agricultural Licensing Board • Valid thru Dec 2028</span>
                </div>
              </div>
              <StatusBadge status="success" label="Verified Active" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-base)', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Award className="text-emerald-500" size={20} />
                <div>
                  <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Pesticide & Chemical Application Permit</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class A Commercial Operator Permit • Valid thru Oct 2027</span>
                </div>
              </div>
              <StatusBadge status="success" label="Verified Active" />
            </div>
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
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Account Security & Credentials</h3>
          
          <div style={{ maxWidth: '500px', marginBottom: '2.5rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Update Account Password</h4>
            <div className={styles.formGroup}>
              <label>Current Password</label>
              <input type="password" value={currentPass} onChange={(e) => setCurrentPass(e.target.value)} placeholder="••••••••" />
            </div>
            <div className={styles.formGroup}>
              <label>New Password</label>
              <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="••••••••" />
            </div>
            <div className={styles.formGroup}>
              <label>Confirm New Password</label>
              <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="••••••••" />
            </div>
            <button 
              onClick={() => {
                if (!currentPass || !newPass) { toast.error('Please enter current and new password'); return; }
                if (newPass !== confirmPass) { toast.error('Passwords do not match'); return; }
                toast.success('Password updated successfully!');
                setCurrentPass(''); setNewPass(''); setConfirmPass('');
              }} 
              className={styles.actionButton}
            >
              Update Password
            </button>
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Active Devices & Connected Sessions</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Laptop size={20} style={{ color: 'var(--color-primary)' }} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Chrome 124 on Windows 11 (Current Session)</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Nairobi, Kenya • IP 102.89.42.12</span>
                  </div>
                </div>
                <StatusBadge status="success" label="Active Now" />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-base)', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Smartphone size={20} style={{ color: 'var(--text-muted)' }} />
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>AgriSmart iOS Mobile App</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>iPhone 15 Pro • Last active 3 hours ago</span>
                  </div>
                </div>
                <button onClick={() => toast.success('Session revoked successfully')} style={{ background: 'none', border: '1px solid var(--border-subtle)', color: 'var(--color-danger)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}>
                  Revoke Access
                </button>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'activity',
      label: 'Activity & Performance',
      icon: <Activity size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Executive Audit Trail & Logins</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)', marginTop: '6px' }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Approved Purchase Order #PO-4592 (Fertilizer Batch)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2 hours ago</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>Approved $14,200 payment to Yara Fertilizers Ltd for NPK 17-17-17 shipment.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)', marginTop: '6px' }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Resolved Weather Advisory Threshold Breach</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>5 hours ago</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>Acknowledged low soil moisture alert for North Field Alpha and scheduled drip run.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)', marginTop: '6px' }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>Registered New Dairy Livestock Entry (Tag CK-8942)</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Yesterday</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>Logged full pedigree, RFID e-tag serial #984000382210, and initial weight 480 kg.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'docs',
      label: 'Certifications & Docs',
      icon: <FileText size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Uploaded Compliance Documents</h3>
            <button onClick={() => toast.info('Document uploader modal active. Select PDF or Image.')} className={styles.actionButton} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Upload size={16} /> Upload Document
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ padding: '16px', border: '1px solid var(--border-subtle)', borderRadius: '10px', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FileText size={24} style={{ color: 'var(--color-primary)' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Agronomist_License_2026.pdf</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PDF • 2.4 MB • Uploaded May 12</span>
                </div>
              </div>
              <button onClick={() => toast.success('Downloading document PDF...')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>
                <Download size={18} />
              </button>
            </div>

            <div style={{ padding: '16px', border: '1px solid var(--border-subtle)', borderRadius: '10px', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FileText size={24} style={{ color: 'var(--color-primary)' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-primary)' }}>National_ID_Verified.pdf</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PDF • 1.1 MB • Uploaded Jan 04</span>
                </div>
              </div>
              <button onClick={() => toast.success('Downloading document PDF...')} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer' }}>
                <Download size={18} />
              </button>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: <Settings size={18} />,
      content: (
        <div className={styles.settingsPanel}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>System Preferences</h3>
          
          <div style={{ maxWidth: '500px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className={styles.formGroup}>
              <label>Default Landing Module</label>
              <select style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border-subtle)', borderRadius: '8px', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
                <option>Executive Dashboard (/dashboard)</option>
                <option>Crops Workspace (/crops)</option>
                <option>Livestock Registry (/livestock)</option>
                <option>Finance Center (/finance)</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Timezone</label>
              <select style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border-subtle)', borderRadius: '8px', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
                <option>(GMT+03:00) Nairobi, Africa/Nairobi</option>
                <option>(GMT+00:00) UTC / London</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Default Currency Unit</label>
              <select style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border-subtle)', borderRadius: '8px', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
                <option>USD ($)</option>
                <option>KES (KSh)</option>
                <option>EUR (€)</option>
              </select>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className={styles.pageContainer}>
      <div className={styles.headerCard}>
        <div className={styles.avatar}>
          {avatarUrl ? (
            <img src={avatarUrl} alt="User Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            fullName.charAt(0).toUpperCase()
          )}
        </div>
        <div className={styles.profileInfo}>
          <h1>{fullName}</h1>
          <p><strong>{title}</strong> • Malibu Farm HQ</p>
          <p>{email} • {phone} • {location}</p>
        </div>
      </div>

      <div className={styles.contentArea}>
        <TabWorkspace tabs={tabs} defaultTab="personal" />
      </div>
    </div>
  );
}
