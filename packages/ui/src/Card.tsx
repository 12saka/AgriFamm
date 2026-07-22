import React from 'react';
import styles from './Card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'flat' | 'raised' | 'elevated' | 'glass';
  interactive?: boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  interactive = false,
  className = '',
  children,
  ...props
}) => {
  const variantClass = variant !== 'default' && styles[variant] ? styles[variant] : '';
  const interactiveClass = interactive ? styles.interactive : '';

  return (
    <div
      className={`${styles.card} ${variantClass} ${interactiveClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
};

