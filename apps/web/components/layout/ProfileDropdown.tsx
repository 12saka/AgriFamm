'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { User, Building, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import styles from './ProfileDropdown.module.css';

export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [displayName, setDisplayName] = useState('Timothy Kipsorem');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const { logout, user } = useAuth();

  const loadProfile = useCallback(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      const savedAvatar = localStorage.getItem('agrifamm_user_avatar');
      if (savedName) setDisplayName(savedName);
      else if (user?.name) setDisplayName(user.name);

      if (savedAvatar) setAvatarUrl(savedAvatar);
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
              <span className={styles.userRole}>{user?.role || 'Farm Owner'} • Malibu Farm</span>
              <div className={styles.userStatus}>
                <span className={styles.userStatusDot}></span>
                Online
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
              onClick={() => { setIsOpen(false); logout(); }} 
              className={`${styles.menuItem} ${styles.logoutItem}`}
              style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <span className={styles.menuItemIcon}><LogOut size={16} /></span>
              Logout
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
