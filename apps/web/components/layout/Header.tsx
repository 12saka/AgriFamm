'use client';

import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { Notification } from '@farmerp/types';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get<Notification[]>('notifications');
      setNotifications(res);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`notifications/${id}/read`, {});
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const clearAll = async () => {
    try {
      await api.delete('notifications');
      setNotifications([]);
    } catch (err) {
      console.error('Failed to clear notifications', err);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.farmSelectContainer}>
        <span className={styles.farmLabel}>Active Farm</span>
        <select className={styles.farmSelect}>
          <option>Green Valley Farm</option>
        </select>
      </div>

      <div className={styles.actions} ref={dropdownRef}>
        <button
          className={styles.notiBtn}
          onClick={() => setShowNotifications(!showNotifications)}
          title="Notifications"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" /></svg>
          {unreadCount > 0 && <span className={styles.badge}>{unreadCount}</span>}
        </button>

        {showNotifications && (
          <div className={styles.dropdown}>
            <div className={styles.dropdownHeader}>
              <span>Notifications ({unreadCount} new)</span>
              {notifications.length > 0 && (
                <button className={styles.clearBtn} onClick={clearAll}>
                  Clear all
                </button>
              )}
            </div>
            
            <div className={styles.list}>
              {notifications.length === 0 ? (
                <div className={styles.empty}>No notifications</div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`${styles.item} ${!notif.read ? styles.unread : ''}`}
                    onClick={() => !notif.read && markAsRead(notif.id)}
                  >
                    <div className={styles.itemHeader}>
                      <span className={`${styles.typeBadge} ${styles[notif.type.toLowerCase()]}`}>
                        {notif.type}
                      </span>
                      <span className={styles.time}>
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={styles.itemTitle}>{notif.title}</div>
                    <div className={styles.itemMessage}>{notif.message}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
