'use client';

import React, { useState, useEffect } from 'react';
import { Search, Menu, Wifi, WifiOff, RefreshCw, Shield, Globe, Building2 } from 'lucide-react';
import { FarmSwitcher } from './FarmSwitcher';
import { CommandPalette } from './CommandPalette';
import { WeatherWidget } from './WeatherWidget';
import { QuickActionMenu } from './QuickActionMenu';
import { ThemeToggle } from './ThemeToggle';
import { NotificationDropdown } from './NotificationDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import styles from './Header.module.css';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const { status, syncNow } = useOfflineSync();
  const [activeRole, setActiveRole] = useState('Owner');

  // Open on Ctrl+K
  useKeyboardShortcut('Ctrl+k', (e) => {
    e.preventDefault();
    setIsCommandPaletteOpen(true);
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('agrifamm_user_role');
      if (savedRole) setActiveRole(savedRole);
    }
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const role = e.target.value;
    setActiveRole(role);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_user_role', role);
      window.dispatchEvent(new CustomEvent('agrifamm_role_changed', { detail: { role } }));
    }
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.left}>
          {onToggleMobileSidebar && (
            <button 
              className={styles.mobileMenuBtn} 
              onClick={onToggleMobileSidebar}
              aria-label="Toggle navigation menu"
            >
              <Menu size={20} />
            </button>
          )}

          {/* Primary Farm Switcher with Integrated Tenant Identity */}
          <div className={styles.farmSwitcherWrapper}>
            <FarmSwitcher />
          </div>

          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, background: 'var(--bg-base)', padding: '2px 8px', borderRadius: '6px', border: '1px solid var(--border-subtle)', whiteSpace: 'nowrap' }} className={styles.orgTag}>
            Org: ORG-KE-9482
          </span>
        </div>

        <div className={styles.center}>
          <div 
            className={styles.searchBar} 
            onClick={() => setIsCommandPaletteOpen(true)}
            role="button"
            tabIndex={0}
          >
            <Search className={styles.searchIcon} size={16} />
            <span className={styles.searchText}>Search anything in enterprise...</span>
            <div className={styles.searchShortcut}>
              <span>Ctrl</span>
              <span>K</span>
            </div>
          </div>
        </div>

        <div className={styles.right}>
          {/* Compact RBAC Role Pill */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(59, 130, 246, 0.12)', padding: '3px 8px', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.25)', whiteSpace: 'nowrap' }}>
            <Shield size={12} style={{ color: '#3B82F6' }} />
            <select
              value={activeRole}
              onChange={handleRoleChange}
              style={{ background: 'transparent', border: 'none', color: '#3B82F6', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', outline: 'none' }}
            >
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
              <option value="Farm Manager">Farm Manager</option>
              <option value="Agronomist">Agronomist</option>
              <option value="Vet">Veterinarian</option>
              <option value="Finance Officer">Finance Officer</option>
              <option value="Read-only Auditor">Auditor (Read-Only)</option>
            </select>
          </div>

          {/* Sync Status Indicator */}
          <button 
            onClick={syncNow}
            className={`${styles.syncStatus} ${status.isOnline ? styles.syncOnline : styles.syncOffline}`}
            title={status.isOnline ? 'Online (Click to force sync)' : 'Offline Mode Active'}
            type="button"
          >
            {status.isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
            <span>{status.isOnline ? 'Online' : 'Offline'}</span>
            {status.pendingSyncCount > 0 && (
              <span className={styles.syncBadge}>
                {status.pendingSyncCount}
              </span>
            )}
          </button>

          <div className={styles.weatherWrapper}>
            <WeatherWidget temp={22} condition="sunny" location="Malibu Farm" rainProbability={10} />
          </div>
          
          <div className={styles.actions}>
            <QuickActionMenu />
            <div className={styles.divider}></div>
            <ThemeToggle />
            <NotificationDropdown />
            <div className={styles.divider}></div>
            <ProfileDropdown />
          </div>
        </div>
      </header>

      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setIsCommandPaletteOpen(false)} 
      />
    </>
  );
};
