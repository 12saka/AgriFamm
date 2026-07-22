'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronRight, Settings, Users, Tractor, CloudRain, Package, CircleDollarSign, Sprout, Cat, CheckSquare, PlusCircle } from 'lucide-react';
import styles from './CommandPalette.module.css';
import { useKeyboardShortcut } from '../../hooks/useKeyboardShortcut';

interface MockItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  path: string[];
  icon: React.ReactNode;
}

const mockData: MockItem[] = [
  { id: '1', title: 'Dairy Cows', subtitle: 'Herd management', category: 'Animals', path: ['Livestock', 'Cows'], icon: <Cat size={18} /> },
  { id: '2', title: 'Wheat Field A', subtitle: 'North section', category: 'Fields', path: ['Fields', 'Wheat'], icon: <Sprout size={18} /> },
  { id: '3', title: 'John Deere Tractor', subtitle: 'Maintenance due', category: 'Equipment', path: ['Equipment', 'Vehicles'], icon: <Tractor size={18} /> },
  { id: '4', title: 'Timothy Kipsorem', subtitle: 'Farm Owner', category: 'Employees', path: ['Workforce', 'Management'], icon: <Users size={18} /> },
  { id: '5', title: 'Fertilizer NPK', subtitle: 'Low stock', category: 'Inventory', path: ['Storage', 'Chemicals'], icon: <Package size={18} /> },
  { id: '6', title: 'Q3 Financial Report', subtitle: 'Generated Oct 12', category: 'Finance', path: ['Finance', 'Reports'], icon: <CircleDollarSign size={18} /> },
  { id: '7', title: 'Weather Forecast', subtitle: 'Rain expected', category: 'Weather', path: ['Dashboard', 'Weather'], icon: <CloudRain size={18} /> },
  { id: '8', title: 'Account Settings', subtitle: 'Profile and security', category: 'Settings', path: ['Settings', 'Account'], icon: <Settings size={18} /> },
  { id: '9', title: 'Corn Harvest', subtitle: 'Planning phase', category: 'Crops', path: ['Crops', 'Corn'], icon: <Sprout size={18} /> },
  { id: '10', title: 'Add New Task', subtitle: 'Create a task', category: 'Quick Actions', path: ['Tasks', 'New'], icon: <CheckSquare size={18} /> },
];

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useKeyboardShortcut('Escape', () => {
    if (isOpen) onClose();
  });

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 10);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const filteredData = query
    ? mockData.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      )
    : mockData.filter(item => item.category === 'Quick Actions' || item.category === 'Settings');

  // Group by category
  const groupedData = filteredData.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MockItem[]>);

  // Flatten for keyboard navigation
  const flatItems = Object.values(groupedData).flat();

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(flatItems.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + flatItems.length) % Math.max(flatItems.length, 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flatItems.length > 0) {
        // Handle selection (mock navigation)
        console.log('Selected:', flatItems[selectedIndex].title);
        onClose();
      }
    }
  };

  useEffect(() => {
    const selectedElement = resultsRef.current?.querySelector(`[aria-selected="true"]`);
    if (selectedElement) {
      selectedElement.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  let globalIndex = 0;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.palette} onClick={(e) => e.stopPropagation()}>
        <div className={styles.searchHeader}>
          <Search className={styles.searchIcon} size={20} />
          <input
            ref={inputRef}
            className={styles.searchInput}
            placeholder="Search animals, crops, equipment..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <span className={styles.shortcutBadge}>Esc to close</span>
        </div>

        <div className={styles.results} ref={resultsRef}>
          {Object.entries(groupedData).map(([category, items]) => (
            <div key={category} className={styles.section}>
              <div className={styles.sectionTitle}>{category}</div>
              {items.map((item) => {
                const isSelected = globalIndex === selectedIndex;
                globalIndex++;
                return (
                  <div
                    key={item.id}
                    className={styles.item}
                    aria-selected={isSelected}
                    onMouseEnter={() => {
                      // Find the real index
                      const newIndex = flatItems.findIndex(f => f.id === item.id);
                      if (newIndex !== -1) setSelectedIndex(newIndex);
                    }}
                    onClick={() => {
                      console.log('Selected:', item.title);
                      onClose();
                    }}
                  >
                    <div className={styles.itemIcon}>{item.icon}</div>
                    <div className={styles.itemContent}>
                      <span className={styles.itemTitle}>{item.title}</span>
                      <span className={styles.itemSubtitle}>{item.subtitle}</span>
                    </div>
                    <div className={styles.itemPath}>
                      {item.path.map((segment, idx) => (
                        <React.Fragment key={idx}>
                          <span>{segment}</span>
                          {idx < item.path.length - 1 && <ChevronRight size={12} />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {flatItems.length === 0 && (
            <div className={styles.emptyState}>
              No results found for "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
