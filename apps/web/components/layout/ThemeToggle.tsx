'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import styles from './ThemeToggle.module.css';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className={styles.button} style={{ width: 36, height: 36 }} />;
  }

  return (
    <button 
      className={styles.button} 
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      <div className={`${styles.iconWrapper} ${styles.sunIcon}`}>
        <Sun size={20} />
      </div>
      <div className={`${styles.iconWrapper} ${styles.moonIcon}`}>
        <Moon size={20} />
      </div>
    </button>
  );
};
