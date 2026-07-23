'use client';

import React, { useState } from 'react';
import { Search, Menu } from 'lucide-react';
import { FarmSwitcher } from './FarmSwitcher';
import { CommandPalette } from './CommandPalette';
import { WeatherWidget } from './WeatherWidget';
import { QuickActionMenu } from './QuickActionMenu';
import { ThemeToggle } from './ThemeToggle';
import { NotificationDropdown } from './NotificationDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut';
import styles from './Header.module.css';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileSidebar }) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Open on Ctrl+K
  useKeyboardShortcut('Ctrl+k', (e) => {
    e.preventDefault();
    setIsCommandPaletteOpen(true);
  });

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
              <Menu size={22} />
            </button>
          )}
          <div className={styles.farmSwitcherWrapper}>
            <FarmSwitcher />
          </div>
        </div>

        <div className={styles.center}>
          <div 
            className={styles.searchBar} 
            onClick={() => setIsCommandPaletteOpen(true)}
            role="button"
            tabIndex={0}
          >
            <Search className={styles.searchIcon} size={18} />
            <span className={styles.searchText}>Search anything...</span>
            <div className={styles.searchShortcut}>
              <span>Ctrl</span>
              <span>K</span>
            </div>
          </div>
        </div>

        <div className={styles.right}>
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
