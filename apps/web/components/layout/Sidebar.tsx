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

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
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
  ];

  const [displayName, setDisplayName] = React.useState('User');
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);

  const loadProfile = React.useCallback(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farmer_name');
      const savedAvatar = localStorage.getItem('agrifamm_user_avatar');
      if (savedName) setDisplayName(savedName);
      else if (user?.name) setDisplayName(user.name);

      if (savedAvatar) setAvatarUrl(savedAvatar);
    }
  }, [user]);

  React.useEffect(() => {
    loadProfile();
    window.addEventListener('agrifamm_profile_updated', loadProfile);
    return () => window.removeEventListener('agrifamm_profile_updated', loadProfile);
  }, [loadProfile]);

  const handleNavClick = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Dark Overlay Backdrop */}
      {isOpen && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}

      <aside className={`${styles.sidebar} ${isOpen ? styles.mobileOpen : ''}`}>
        <div className={styles.brand}>
          <div className={styles.logoSymbol}>
            <Sprout className="w-6 h-6 text-white" style={{ strokeWidth: 2.2 }} />
          </div>
          <div className={styles.logoTextGroup}>
            <span className={styles.logoText}>
              Agri<span className={styles.logoTextHighlight}>Smart</span>
            </span>
            <span className={styles.logoSubtext}>FARM MANAGEMENT</span>
          </div>
          {onClose && (
            <button className={styles.mobileCloseBtn} onClick={onClose} aria-label="Close sidebar">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          )}
        </div>

        <nav className={styles.nav}>
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={handleNavClick}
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
            {avatarUrl ? (
              <img src={avatarUrl} alt="User Avatar" className={styles.avatarImg} />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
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
    </>
  );
};

