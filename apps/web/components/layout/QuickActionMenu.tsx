'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Beef, Sprout, MapPin, Users, CheckSquare, Package, Receipt, FileText } from 'lucide-react';
import styles from './QuickActionMenu.module.css';

export const QuickActionMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const actions = [
    { icon: <Beef size={18} />, label: 'Add Animal', path: '/livestock?action=add' },
    { icon: <Sprout size={18} />, label: 'Add Crop', path: '/crops?action=add' },
    { icon: <MapPin size={18} />, label: 'Add Field', path: '/fields?action=add' },
    { icon: <Users size={18} />, label: 'Add Employee', path: '/workforce?action=add' },
    { icon: <CheckSquare size={18} />, label: 'New Task', path: '/tasks?action=add' },
    { icon: <Package size={18} />, label: 'Add Inventory', path: '/inventory?action=add' },
    { icon: <Receipt size={18} />, label: 'Record Expense', path: '/finance?action=add' },
    { icon: <FileText size={18} />, label: 'Generate Report', path: '/reports?action=add' },
  ];

  const handleActionClick = (path: string) => {
    setIsOpen(false);
    router.push(path);
  };

  return (
    <div className={styles.container} ref={dropdownRef}>
      <button 
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        data-state={isOpen ? 'open' : 'closed'}
        aria-label="Quick actions"
      >
        <Plus size={20} />
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.header}>
            <span className={styles.title}>Quick Actions</span>
          </div>
          <div className={styles.grid}>
            {actions.map((action, idx) => (
              <button 
                key={idx} 
                className={styles.actionItem} 
                onClick={() => handleActionClick(action.path)}
              >
                <div className={styles.iconWrapper}>
                  {action.icon}
                </div>
                <span className={styles.label}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
