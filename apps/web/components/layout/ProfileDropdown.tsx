'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { User, Building, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import styles from './ProfileDropdown.module.css';

export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [displayName, setDisplayName] = useState('Farm Owner');
  const [displayEmail, setDisplayEmail] = useState('farmer@agrifamm.com');
  const [farmName, setFarmName] = useState('Enterprise Farm');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const { logout, user } = useAuth();

  const loadProfile = useCallback(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      const savedEmail = localStorage.getItem('agrifamm_user_email');
      const savedAvatar = localStorage.getItem('agrifamm_user_avatar');
      const savedFarm = localStorage.getItem('agrifamm_farm_name');

      if (savedName) setDisplayName(savedName);
      else if (user?.name) setDisplayName(user.name);

      if (savedEmail) setDisplayEmail(savedEmail);
      else if (user?.email) setDisplayEmail(user.email);

      if (savedAvatar) setAvatarUrl(savedAvatar);
      else if ((user as any)?.avatarUrl) setAvatarUrl((user as any).avatarUrl);

      if (savedFarm) setFarmName(savedFarm);
    }
  }, [user]);

  useEffect(() => {
    loadProfile();
    window.addEventListener('agrifamm_profile_updated', loadProfile);
    return () => window.removeEventListener('agrifamm_profile_updated', loadProfile);
  }, [loadProfile]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="User menu"
      >
        <div className={styles.avatar}>
          {avatarUrl ? <img src={avatarUrl} alt="Avatar" className={styles.avatarImg} /> : initial}
        </div>
        <div className={styles.statusDot}></div>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <div className={styles.headerAvatar}>
              {avatarUrl ? <img src={avatarUrl} alt="Avatar" className={styles.avatarImg} /> : initial}
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{displayName}</span>
              <span className={styles.userRole}>{displayEmail}</span>
              <span className={styles.userRole} style={{ marginTop: '2px', color: 'var(--color-primary-light)' }}>{user?.role || 'Farm Owner'} • {farmName}</span>
              <div className={styles.userStatus} style={{ marginTop: '4px' }}>
                <span className={styles.userStatusDot}></span>
                Logged In & Active
              </div>
            </div>
          </div>

          <div className={styles.menu}>
            <Link href="/profile" className={styles.menuItem} onClick={() => setIsOpen(false)}>
              <span className={styles.menuItemIcon}><User size={16} /></span>
              My Profile
            </Link>
            <Link href="/settings" className={styles.menuItem} onClick={() => setIsOpen(false)}>
              <span className={styles.menuItemIcon}><Building size={16} /></span>
              Farm Profile
            </Link>
            <Link href="/settings" className={styles.menuItem} onClick={() => setIsOpen(false)}>
              <span className={styles.menuItemIcon}><Settings size={16} /></span>
              Settings
            </Link>

            <div className={styles.divider}></div>

            <button 
              onClick={() => { 
                setIsOpen(false); 
                logout(); 
              }} 
              className={`${styles.menuItem} ${styles.logoutItem}`}
              style={{ width: '100%', textAlign: 'left', background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', cursor: 'pointer', padding: '8px 12px', fontWeight: 700, marginTop: '4px' }}
            >
              <span className={styles.menuItemIcon}><LogOut size={16} style={{ color: '#EF4444' }} /></span>
              Sign Out / Logout
            </button>
          </div>

          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Last login</span>
              <span className={styles.statValue}>Today, 09:41 AM</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Active devices</span>
              <span className={styles.statValue}>2 sessions</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Plan</span>
              <span className={styles.statValue}>Enterprise</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
