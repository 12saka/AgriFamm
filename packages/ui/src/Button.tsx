'use client';

import React from 'react';
import styles from './Button.module.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const buttonClass = `${styles.btn} ${styles[variant]} ${styles[size]} ${loading ? styles.loading : ''} ${className}`;
  return (
    <button className={buttonClass} disabled={disabled || loading} {...props}>
      {loading ? (
        <span className={styles.spinnerWrapper}>
          <span className={styles.spinner} />
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
};
