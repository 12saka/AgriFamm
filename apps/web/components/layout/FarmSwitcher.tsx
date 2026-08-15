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
];

export const FarmSwitcher: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFarmId, setActiveFarmId] = useState('0');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [customFarm, setCustomFarm] = useState<Farm | null>(null);

  const loadFarmState = () => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('agrifamm_farm_name');
      const savedLoc = localStorage.getItem('agrifamm_location') || 'Rift Valley, KE';
      const savedId = localStorage.getItem('agrifamm_farm_id') || '0';
      if (savedName) {
        setCustomFarm({
          id: savedId,
          name: savedName,
          location: savedLoc,
          status: 'active',
        });
        setActiveFarmId(savedId);
      } else {
        const savedActiveId = localStorage.getItem('agrifamm_active_farm_id');
        if (savedActiveId) setActiveFarmId(savedActiveId);
      }
    }
  };

  useEffect(() => {
    loadFarmState();
    window.addEventListener('agrifamm_profile_updated', loadFarmState);
    window.addEventListener('agrifamm_farm_changed', loadFarmState);

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('agrifamm_profile_updated', loadFarmState);
      window.removeEventListener('agrifamm_farm_changed', loadFarmState);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectFarm = (farm: Farm) => {
    setActiveFarmId(farm.id);
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_active_farm_id', farm.id);
      localStorage.setItem('agrifamm_farm_name', farm.name);
      localStorage.setItem('agrifamm_location', farm.location);
      window.dispatchEvent(new CustomEvent('agrifamm_farm_changed', { detail: farm }));
      window.dispatchEvent(new CustomEvent('agrifamm_profile_updated'));
    }
  };

  const allFarms = customFarm ? [customFarm, ...mockFarms.filter(f => f.name !== customFarm.name)] : mockFarms;
  const activeFarm = allFarms.find(f => f.id === activeFarmId) || allFarms[0];
  const filteredFarms = allFarms.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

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
