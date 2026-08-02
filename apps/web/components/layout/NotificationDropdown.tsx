'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, AlertTriangle, CloudRain, Syringe, Settings, Check, Archive, Pin, Tractor, CreditCard } from 'lucide-react';
import styles from './NotificationDropdown.module.css';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  category: 'Livestock' | 'Weather' | 'Equipment' | 'Finance' | 'Tasks';
  unread: boolean;
}

const mockNotifications: NotificationItem[] = [
  { id: '1', title: 'Severe Weather Alert', message: 'Heavy frost expected tonight. Protect sensitive crops.', time: '10m ago', type: 'critical', category: 'Weather', unread: true },
  { id: '2', title: 'Vaccination Due', message: 'Herd B requires annual Brucellosis booster.', time: '1h ago', type: 'high', category: 'Livestock', unread: true },
  { id: '3', title: 'Equipment Maintenance', message: 'Tractor T-04 is due for oil change (200hrs).', time: '3h ago', type: 'medium', category: 'Equipment', unread: true },
  { id: '4', title: 'Overdue Invoice', message: 'Supplier Agrochemicals Ltd payment is 3 days late.', time: '5h ago', type: 'high', category: 'Finance', unread: true },
  { id: '5', title: 'Calving Expected', message: 'Cow #402 is showing signs of calving.', time: '1d ago', type: 'high', category: 'Livestock', unread: false },
  { id: '6', title: 'Low Feed Inventory', message: 'Dairy pellets are below 20% threshold.', time: '1d ago', type: 'medium', category: 'Tasks', unread: false },
];

const TABS = ['All', 'Unread', 'Critical', 'Tasks', 'Weather', 'Livestock'];

export const NotificationDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const [notifications, setNotifications] = useState(mockNotifications);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => n.unread).length;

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

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  const markRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Unread') return n.unread;
    if (activeTab === 'Critical') return n.type === 'critical';
    return n.category === activeTab;
  });

  const getIcon = (category: string) => {
    switch (category) {
      case 'Weather': return <CloudRain size={16} />;
      case 'Livestock': return <Syringe size={16} />;
      case 'Equipment': return <Tractor size={16} />;
      case 'Finance': return <CreditCard size={16} />;
      default: return <AlertTriangle size={16} />;
    }
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={`${styles.trigger} ${isOpen ? styles.active : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <div className={styles.headerTop}>
              <h3 className={styles.title}>Notifications</h3>
              <div className={styles.actions}>
                <button className={styles.actionBtn} onClick={markAllRead}>Mark all read</button>
              </div>
            </div>
            <div className={styles.tabs}>
              {TABS.map(tab => (
                <button 
                  key={tab}
                  className={`${styles.tab} ${activeTab === tab ? styles.active : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.list}>
            {filteredNotifications.length === 0 ? (
              <div className={styles.empty}>No notifications in this view.</div>
            ) : (
              filteredNotifications.map(notif => (
                <div key={notif.id} className={`${styles.item} ${styles[notif.type]} ${notif.unread ? styles.unread : ''}`}>
                  <div className={styles.itemIcon}>
                    {getIcon(notif.category)}
                  </div>
                  <div className={styles.itemContent}>
                    <div className={styles.itemHeader}>
                      <span className={styles.itemTitle}>{notif.title}</span>
                      <span className={styles.itemTime}>{notif.time}</span>
                    </div>
                    <div className={styles.itemMessage}>{notif.message}</div>
                  </div>
                  <div className={styles.itemHoverActions}>
                    {notif.unread && (
                      <button className={styles.hoverActionBtn} title="Mark as read" onClick={(e) => markRead(notif.id, e)}>
                        <Check size={14} />
                      </button>
                    )}
                    <button className={styles.hoverActionBtn} title="Archive" onClick={(e) => e.stopPropagation()}>
                      <Archive size={14} />
                    </button>
                    <button className={styles.hoverActionBtn} title="Pin" onClick={(e) => e.stopPropagation()}>
                      <Pin size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className={styles.footer}>
            <Link href="/alerts" className={styles.footerLink} onClick={() => setIsOpen(false)}>
              View All Notifications
            </Link>
            <Link href="/settings" className={styles.footerLink} onClick={() => setIsOpen(false)}>
              <Settings size={16} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
