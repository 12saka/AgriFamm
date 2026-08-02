'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ModalShell } from './ModalShell';
import styles from './ConfirmDialog.module.css';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone and will permanently remove this record.',
  confirmLabel = 'Delete Record',
  cancelLabel = 'Cancel',
}) => {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="sm"
      footer={
        <>
          <button className={styles.cancelBtn} onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            className={styles.confirmBtn}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className={styles.dialogContent}>
        <div className={styles.warningIconBox}>
          <AlertTriangle size={28} />
        </div>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.desc}>{description}</p>
      </div>
    </ModalShell>
  );
};
