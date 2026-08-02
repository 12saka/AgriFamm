'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, Plus, Sprout, Building, MapPin } from 'lucide-react';
import styles from './FarmSwitcher.module.css';

interface Farm {
  id: string;
  name: string;
  location: string;
  status: 'active' | 'maintenance';
}

const mockFarms: Farm[] = [
  { id: '1', name: 'Malibu Farm', location: 'California, US', status: 'active' },
  { id: '2', name: 'Nakuru Highlands', location: 'Rift Valley, KE', status: 'active' },
  { id: '3', name: 'Kericho Tea Estate', location: 'Kericho, KE', status: 'maintenance' },
  { id: '4', name: 'Naivasha Flowers', location: 'Naivasha, KE', status: 'active' },
];

export const FarmSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFarmId, setActiveFarmId] = useState('1');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedId = localStorage.getItem('agrifamm_active_farm_id');
      if (savedId) setActiveFarmId(savedId);
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectFarm = (farm: Farm) => {
    setActiveFarmId(farm.id);
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_active_farm_id', farm.id);
      localStorage.setItem('agrifamm_farm_name', farm.name);
      localStorage.setItem('agrifamm_location', farm.location);
      window.dispatchEvent(new CustomEvent('agrifamm_farm_changed', { detail: farm }));
    }
  };

  const activeFarm = mockFarms.find(f => f.id === activeFarmId);
  const filteredFarms = mockFarms.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        data-state={isOpen ? "open" : "closed"}
      >
        <Sprout size={18} className={styles.triggerIcon} />
        <span>{activeFarm?.name}</span>
        <ChevronDown size={16} className={styles.chevron} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.searchWrapper}>
            <Search size={14} className={styles.searchIcon} />
            <input 
              className={styles.searchInput}
              placeholder="Search farms..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              autoFocus
            />
          </div>

          <div className={styles.list}>
            {filteredFarms.map(farm => (
              <div 
                key={farm.id}
                className={`${styles.item} ${farm.id === activeFarmId ? styles.active : ''}`}
                onClick={() => handleSelectFarm(farm)}
              >
                <div className={styles.itemIcon}>
                  <Building size={16} />
                </div>
                <div className={styles.itemInfo}>
                  <span className={styles.itemName}>{farm.name}</span>
                  <span className={styles.itemLocation}>
                    <MapPin size={10} style={{ display: 'inline', marginRight: 2 }} />
                    {farm.location}
                  </span>
                </div>
                <span className={`${styles.statusBadge} ${farm.status === 'active' ? styles.statusActive : styles.statusMaintenance}`}>
                  {farm.status === 'active' ? 'Active' : 'Maint.'}
                </span>
                {farm.id === activeFarmId && (
                  <Check size={16} className={styles.checkIcon} />
                )}
              </div>
            ))}
          </div>

          <div className={styles.footer}>
            <button className={styles.addBtn}>
              <Plus size={16} />
              Add New Farm
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
