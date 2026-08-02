'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { UpgradeModal } from '../subscription/UpgradeModal';
import { AgriCoPilotWidget } from '../agricopilot/AgriCoPilotWidget';
import { getRouteByPath } from '../../config/routes';
import styles from './AppLayout.module.css';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const routeConfig = getRouteByPath(pathname);
  const currentTitle = routeConfig?.name || 'Operational Workspace';
  const isDashboard = pathname === '/dashboard';

  return (
    <div className={styles.container}>
      <UpgradeModal />
      <AgriCoPilotWidget />
      <Sidebar 
        isOpen={isMobileSidebarOpen} 
        onClose={() => setIsMobileSidebarOpen(false)} 
      />

      <div className={styles.mainContent}>
        <Header 
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)} 
        />

        {/* Fixed Navigation Header Bar (directly below Header, does NOT scroll with content area) */}
        <div className={styles.breadcrumbBarContainer}>
          <div className={styles.breadcrumbBar}>
            <div className={styles.breadcrumbs}>
              <Link href="/dashboard" className={styles.crumbLink}>
                <Home size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Home
              </Link>
              <ChevronRight size={14} />
              <span className={styles.crumbActive}>{currentTitle}</span>
            </div>

            {!isDashboard && (
              <button 
                onClick={() => router.back()} 
                className={styles.backBtn}
                title="Go back to previous page"
              >
                <ChevronLeft size={14} />
                <span>Back</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Page Content Area */}
        <main className={styles.pageContent}>
          {children}
        </main>
      </div>
    </div>
  );
}
