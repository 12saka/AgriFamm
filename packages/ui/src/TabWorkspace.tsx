'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './TabWorkspace.module.css';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  content: React.ReactNode;
}

export interface TabWorkspaceProps {
  tabs: TabItem[];
  defaultTab?: string;
}

export function TabWorkspace({ tabs, defaultTab }: TabWorkspaceProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const activeIndex = tabs.findIndex((t) => t.id === activeTab);
    const activeEl = tabsRef.current[activeIndex];
    if (activeEl) {
      setIndicatorStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
      });
    }
  }, [activeTab, tabs]);

  return (
    <div className={styles.workspace}>
      <div className={styles.tabBarContainer}>
        <div className={styles.tabList} role="tablist">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(el) => (tabsRef.current[index] = el)}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`${styles.tabBtn} ${activeTab === tab.id ? styles.active : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon && <span className={styles.tabIcon}>{tab.icon}</span>}
              <span className={styles.tabLabel}>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={styles.tabBadge}>{tab.badge}</span>
              )}
            </button>
          ))}
          <div
            className={styles.indicator}
            style={{ left: `${indicatorStyle.left}px`, width: `${indicatorStyle.width}px` }}
          />
        </div>
      </div>
      <div className={styles.contentArea}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            className={`${styles.tabPanel} ${activeTab === tab.id ? styles.panelActive : ''}`}
            hidden={activeTab !== tab.id}
          >
            {activeTab === tab.id && tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
