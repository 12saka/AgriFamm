'use client';

import React from 'react';
import { Search, LayoutList, LayoutGrid, Map, Calendar, BarChart2 } from 'lucide-react';
import styles from './PageToolbar.module.css';

export interface PageToolbarProps {
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: Array<{
    id: string;
    label: string;
    options: Array<{ value: string; label: string }>;
    value: string;
    onChange: (val: string) => void;
  }>;
  activeView?: 'table' | 'grid' | 'map' | 'calendar' | 'chart';
  onViewChange?: (view: 'table' | 'grid' | 'map' | 'calendar' | 'chart') => void;
  availableViews?: Array<'table' | 'grid' | 'map' | 'calendar' | 'chart'>;
  children?: React.ReactNode;
}

export const PageToolbar: React.FC<PageToolbarProps> = ({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters = [],
  activeView,
  onViewChange,
  availableViews = ['table', 'grid'],
  children,
}) => {
  return (
    <div className={styles.toolbar}>
      <div className={styles.leftGroup}>
        {onSearchChange && (
          <div className={styles.searchBox}>
            <Search className={styles.searchIcon} size={16} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        )}

        {filters.map((filter) => (
          <select
            key={filter.id}
            className={styles.filterSelect}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
          >
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
      </div>

      <div className={styles.rightGroup}>
        {children}

        {onViewChange && availableViews.length > 1 && (
          <div style={{ display: 'flex', gap: '4px' }}>
            {availableViews.includes('table') && (
              <button
                className={`${styles.viewToggleBtn} ${activeView === 'table' ? styles.viewToggleActive : ''}`}
                onClick={() => onViewChange('table')}
                title="Table View"
              >
                <LayoutList size={16} />
              </button>
            )}
            {availableViews.includes('grid') && (
              <button
                className={`${styles.viewToggleBtn} ${activeView === 'grid' ? styles.viewToggleActive : ''}`}
                onClick={() => onViewChange('grid')}
                title="Grid View"
              >
                <LayoutGrid size={16} />
              </button>
            )}
            {availableViews.includes('map') && (
              <button
                className={`${styles.viewToggleBtn} ${activeView === 'map' ? styles.viewToggleActive : ''}`}
                onClick={() => onViewChange('map')}
                title="Map View"
              >
                <Map size={16} />
              </button>
            )}
            {availableViews.includes('calendar') && (
              <button
                className={`${styles.viewToggleBtn} ${activeView === 'calendar' ? styles.viewToggleActive : ''}`}
                onClick={() => onViewChange('calendar')}
                title="Calendar View"
              >
                <Calendar size={16} />
              </button>
            )}
            {availableViews.includes('chart') && (
              <button
                className={`${styles.viewToggleBtn} ${activeView === 'chart' ? styles.viewToggleActive : ''}`}
                onClick={() => onViewChange('chart')}
                title="Analytics View"
              >
                <BarChart2 size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
