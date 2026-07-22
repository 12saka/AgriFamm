'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { 
  LayoutDashboard, Home, MapPin, Sprout, Beef, Warehouse, 
  Package, DollarSign, Wrench, Users, Calendar, CloudSun, 
  BarChart3, Bell, Settings, User
} from 'lucide-react';
import styles from './Sidebar.module.css';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Farm Overview', path: '/farms', icon: <Home className="w-5 h-5" /> },
    { name: 'Fields & Maps', path: '/fields', icon: <MapPin className="w-5 h-5" /> },
    { name: 'Crops', path: '/crops', icon: <Sprout className="w-5 h-5" /> },
    { name: 'Livestock', path: '/livestock', icon: <Beef className="w-5 h-5" /> },
    { name: 'Storage & Silos', path: '/storage', icon: <Warehouse className="w-5 h-5" /> },
    { name: 'Inventory', path: '/inventory', icon: <Package className="w-5 h-5" /> },
    { name: 'Finance', path: '/finance', icon: <DollarSign className="w-5 h-5" /> },
    { name: 'Equipment', path: '/equipment', icon: <Wrench className="w-5 h-5" /> },
    { name: 'Workforce', path: '/workforce', icon: <Users className="w-5 h-5" /> },
    { name: 'Tasks & Calendar', path: '/tasks', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Weather', path: '/weather', icon: <CloudSun className="w-5 h-5" /> },
    { name: 'Reports & Analytics', path: '/reports', icon: <BarChart3 className="w-5 h-5" /> },
    { name: 'Alerts & Notifications', path: '/alerts', icon: <Bell className="w-5 h-5" /> },
    { name: 'Settings', path: '/settings', icon: <Settings className="w-5 h-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
  ];

  const [displayName, setDisplayName] = React.useState('User');

  React.useEffect(() => {
    const savedName = localStorage.getItem('agrifamm_farmer_name');
    if (savedName) {
      setDisplayName(savedName);
    } else if (user?.name) {
      setDisplayName(user.name);
    }
  }, [user]);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.logoSymbol}>
          <Sprout className="w-5 h-5 text-white" />
        </div>
        <div className={styles.logoTextGroup}>
          <span className={styles.logoText}>AgriSmart</span>
          <span className={styles.logoSubtext}>FARM MANAGEMENT</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              {item.icon}
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className={styles.profileCard}>
        <div className={styles.avatar}>
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{displayName}</div>
          <div className={styles.userRole}>{user?.role || 'Farm Owner'}</div>
        </div>
        <button className={styles.logoutBtn} onClick={logout} title="Sign Out">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
        </button>
      </div>
    </aside>
  );
};

