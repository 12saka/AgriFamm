'use client';

import React, { useState, useRef, useEffect } from 'react';
import { User, Shield, Settings, LayoutDashboard, Palette, Globe, Bell, HelpCircle, Book, Keyboard, MessageSquare, LogOut } from 'lucide-react';
import styles from './ProfileDropdown.module.css';

export const ProfileDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const menuItems = [
    { icon: <User size={16} />, label: 'My Profile' },
    { icon: <Shield size={16} />, label: 'Farm Profile' },
    { icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { icon: <Settings size={16} />, label: 'Account Settings' },
    { icon: <Palette size={16} />, label: 'Appearance' },
    { icon: <Globe size={16} />, label: 'Language' },
    { icon: <Bell size={16} />, label: 'Notifications' },
    { icon: <Shield size={16} />, label: 'Security' },
    { icon: <HelpCircle size={16} />, label: 'Help Center' },
    { icon: <Book size={16} />, label: 'Documentation' },
    { icon: <Keyboard size={16} />, label: 'Keyboard Shortcuts' },
    { icon: <MessageSquare size={16} />, label: 'Feedback' },
  ];

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="User menu"
      >
        <div className={styles.avatar}>TK</div>
        <div className={styles.statusDot}></div>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <div className={styles.headerAvatar}>TK</div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>Timothy Kipsorem</span>
              <span className={styles.userRole}>Farm Owner • Malibu Farm</span>
              <div className={styles.userStatus}>
                <span className={styles.userStatusDot}></span>
                Online
              </div>
            </div>
          </div>

          <div className={styles.menu}>
            {menuItems.map((item, index) => (
              <React.Fragment key={index}>
                <a href="#" className={styles.menuItem}>
                  <span className={styles.menuItemIcon}>{item.icon}</span>
                  {item.label}
                </a>
              </React.Fragment>
            ))}
            <div className={styles.divider}></div>
            <a href="#" className={`${styles.menuItem} ${styles.logoutItem}`}>
              <span className={styles.menuItemIcon}><LogOut size={16} /></span>
              Logout
            </a>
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
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Storage</span>
              <span className={styles.statValue}>14.2 GB / 50 GB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
