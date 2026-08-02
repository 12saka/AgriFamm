'use client';

import React from 'react';
import { AlertTriangle, RefreshCw, Inbox } from 'lucide-react';
import { EmptyState } from '@farmerp/ui';
import styles from './DataStateWrapper.module.css';

export interface DataStateWrapperProps {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry?: () => void;
  children: React.ReactNode;
}

export const DataStateWrapper: React.FC<DataStateWrapperProps> = ({
  isLoading = false,
  error = null,
  isEmpty = false,
  emptyTitle = 'No data available',
  emptyDescription = 'There are no records matching your criteria yet.',
  emptyIcon,
  emptyActionLabel,
  onEmptyAction,
  onRetry,
  children,
}) => {
  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={`skeleton ${styles.skeletonRow}`} />
        <div className={`skeleton ${styles.skeletonRow}`} />
        <div className={`skeleton ${styles.skeletonRow}`} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <AlertTriangle className={styles.errorIcon} size={36} />
        <div className={styles.errorTitle}>Failed to Load Operational Data</div>
        <div className={styles.errorDesc}>{error}</div>
        {onRetry && (
          <button className={styles.retryBtn} onClick={onRetry}>
            <RefreshCw size={14} /> Retry Loading
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        icon={emptyIcon || <Inbox size={36} />}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return <>{children}</>;
};
