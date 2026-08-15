'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { 
  LayoutDashboard, Home, MapPin, Sprout, Beef, Warehouse, 
  Package, DollarSign, Wrench, Users, Calendar, CloudSun, 
  BarChart3, Bell, Settings, User, Sparkles, Layers, Camera
} from 'lucide-react';
import { ROUTE_CONFIGS } from '../../config/routes';
import styles from './Sidebar.module.css';

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="w-5 h-5" />,
  Sparkles: <Sparkles className="w-5 h-5" style={{ color: '#10B981' }} />,
  Home: <Home className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" style={{ color: '#6366F1' }} />,
  MapPin: <MapPin className="w-5 h-5" />,
  Sprout: <Sprout className="w-5 h-5" />,
  Beef: <Beef className="w-5 h-5" />,
  Package: <Package className="w-5 h-5" />,
  Warehouse: <Warehouse className="w-5 h-5" />,
  DollarSign: <DollarSign className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
  Users: <Users className="w-5 h-5" />,
  Calendar: <Calendar className="w-5 h-5" />,
  CloudSun: <CloudSun className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />,
  Bell: <Bell className="w-5 h-5" />,
  Camera: <Camera className="w-5 h-5" style={{ color: '#10B981' }} />,
  Settings: <Settings className="w-5 h-5" />,
  User: <User className="w-5 h-5" />,
};

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  const menuItems = ROUTE_CONFIGS.filter(r => r.path !== '/profile').map(r => ({
    name: r.shortTitle,
    path: r.path,
    icon: ICON_MAP[r.iconName] || <Home className="w-5 h-5" />,
  }));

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

