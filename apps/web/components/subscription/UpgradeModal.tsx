'use client';

import React from 'react';
import { useSubscription, PlanType } from '../../hooks/useSubscription';
import { Lock, Sparkles, X, ArrowRight, CheckCircle2 } from 'lucide-react';
import styles from './UpgradeModal.module.css';

export const UpgradeModal: React.FC = () => {
  const { upgradeModalOpen, upgradeFeatureInfo, closeUpgradeModal, setPlan } = useSubscription();

  if (!upgradeModalOpen || !upgradeFeatureInfo) return null;

  const handleUpgradeTier = (plan: PlanType) => {
    setPlan(plan);
    closeUpgradeModal();
    alert(`Successfully upgraded to ${plan} Plan! All features are now unlocked.`);
  };

  return (
    <div className={styles.overlay} onClick={closeUpgradeModal}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={closeUpgradeModal}>
          <X size={18} />
        </button>

        <div className={styles.iconWrapper}>
          <Lock size={28} />
        </div>

        <div className={styles.header}>
          <div className={styles.planBadge}>
            <Sparkles size={14} /> Requires {upgradeFeatureInfo.requiredPlan} Plan
          </div>
          <h2 className={styles.title}>Upgrade Required</h2>
          <p className={styles.subtitle}>
            <strong>{upgradeFeatureInfo.title}</strong> {upgradeFeatureInfo.description || `is available on the ${upgradeFeatureInfo.requiredPlan} Plan and above.`}
          </p>
        </div>

        <div style={{ padding: '14px', background: 'var(--bg-surface)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            What you unlock with {upgradeFeatureInfo.requiredPlan}:
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={14} style={{ color: '#10B981' }} />
              <span>Full AI Farm Decision Support System (AgriCoPilot)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={14} style={{ color: '#10B981' }} />
              <span>Expanded Farm & Hectare Resource Limits</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={14} style={{ color: '#10B981' }} />
              <span>Advanced Data Analytics & CSV/PDF Exports</span>
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button 
            className={styles.upgradeBtn}
            onClick={() => handleUpgradeTier(upgradeFeatureInfo.requiredPlan)}
          >
            Upgrade to {upgradeFeatureInfo.requiredPlan} Now <ArrowRight size={16} />
          </button>
          <button className={styles.secondaryBtn} onClick={closeUpgradeModal}>
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};
