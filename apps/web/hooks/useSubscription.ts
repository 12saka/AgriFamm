'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type PlanType = 'STARTER' | 'PROFESSIONAL' | 'BUSINESS' | 'ENTERPRISE';

export interface SubscriptionState {
  plan: PlanType;
  isTrialActive: boolean;
  trialDaysLeft: number;
  trialEndsAt: string;
  maxFarms: number;
  maxHectares: number;
  maxUsers: number;
}

export interface SubscriptionContextType {
  subscription: SubscriptionState;
  setPlan: (plan: PlanType) => void;
  hasFeature: (featureKey: string) => boolean;
  canAddFarm: (currentFarmCount: number) => { allowed: boolean; requiredPlan?: PlanType };
  canAddHectares: (currentHectares: number) => { allowed: boolean; requiredPlan?: PlanType };
  canAddUser: (currentUserCount: number) => { allowed: boolean; requiredPlan?: PlanType };
  upgradeModalOpen: boolean;
  upgradeFeatureInfo: { title: string; requiredPlan: PlanType; description?: string } | null;
  triggerUpgradeModal: (title: string, requiredPlan: PlanType, description?: string) => void;
  closeUpgradeModal: () => void;
}

const PLAN_LIMITS: Record<PlanType, { maxFarms: number; maxHectares: number; maxUsers: number }> = {
  STARTER: { maxFarms: 1, maxHectares: 10, maxUsers: 2 },
  PROFESSIONAL: { maxFarms: 3, maxHectares: 100, maxUsers: 5 },
  BUSINESS: { maxFarms: 10, maxHectares: 1000, maxUsers: 20 },
  ENTERPRISE: { maxFarms: 9999, maxHectares: 999999, maxUsers: 9999 },
};

const FEATURE_TIERS: Record<string, PlanType> = {
  'basic_records': 'STARTER',
  'weather_daily': 'STARTER',
  'calendar_reminders': 'STARTER',
  'pdf_reports': 'STARTER',
  'ai_crop_recommendations': 'PROFESSIONAL',
  'ai_planting_window': 'PROFESSIONAL',
  'yield_prediction': 'PROFESSIONAL',
  'soil_intelligence': 'PROFESSIONAL',
  'pest_prediction': 'PROFESSIONAL',
  'smart_irrigation': 'PROFESSIONAL',
  'gps_mapping': 'PROFESSIONAL',
  'warehouse_inventory': 'PROFESSIONAL',
  'workforce_payroll': 'BUSINESS',
  'fleet_machinery': 'BUSINESS',
  'ai_disease_diagnosis': 'BUSINESS',
  'market_price_prediction': 'BUSINESS',
  'forward_offtake_contracts': 'BUSINESS',
  'rest_api_access': 'BUSINESS',
  'satellite_ndvi': 'ENTERPRISE',
  'iot_sensors_telemetry': 'ENTERPRISE',
  'white_label': 'ENTERPRISE',
  'sso_saml': 'ENTERPRISE',
  'gis_mapping': 'ENTERPRISE',
};

const PLAN_HIERARCHY: Record<PlanType, number> = {
  STARTER: 1,
  PROFESSIONAL: 2,
  BUSINESS: 3,
  ENTERPRISE: 4,
};

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [plan, setPlanState] = useState<PlanType>('PROFESSIONAL');
  const [isTrialActive, setIsTrialActive] = useState(true);
  const [trialDaysLeft, setTrialDaysLeft] = useState(12);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeFeatureInfo, setUpgradeFeatureInfo] = useState<{ title: string; requiredPlan: PlanType; description?: string } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPlan = localStorage.getItem('agrifamm_user_plan') as PlanType;
      if (savedPlan && PLAN_LIMITS[savedPlan]) {
        setPlanState(savedPlan);
      }
    }
  }, []);

  const setPlan = (newPlan: PlanType) => {
    setPlanState(newPlan);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_user_plan', newPlan);
    }
  };

  const hasFeature = (featureKey: string): boolean => {
    const requiredPlan = FEATURE_TIERS[featureKey] || 'STARTER';
    return PLAN_HIERARCHY[plan] >= PLAN_HIERARCHY[requiredPlan];
  };

  const canAddFarm = (currentFarmCount: number) => {
    const limit = PLAN_LIMITS[plan].maxFarms;
    if (currentFarmCount < limit) return { allowed: true };
    const requiredPlan: PlanType = plan === 'STARTER' ? 'PROFESSIONAL' : plan === 'PROFESSIONAL' ? 'BUSINESS' : 'ENTERPRISE';
    return { allowed: false, requiredPlan };
  };

  const canAddHectares = (currentHectares: number) => {
    const limit = PLAN_LIMITS[plan].maxHectares;
    if (currentHectares <= limit) return { allowed: true };
    const requiredPlan: PlanType = plan === 'STARTER' ? 'PROFESSIONAL' : plan === 'PROFESSIONAL' ? 'BUSINESS' : 'ENTERPRISE';
    return { allowed: false, requiredPlan };
  };

  const canAddUser = (currentUserCount: number) => {
    const limit = PLAN_LIMITS[plan].maxUsers;
    if (currentUserCount < limit) return { allowed: true };
    const requiredPlan: PlanType = plan === 'STARTER' ? 'PROFESSIONAL' : plan === 'PROFESSIONAL' ? 'BUSINESS' : 'ENTERPRISE';
    return { allowed: false, requiredPlan };
  };

  const triggerUpgradeModal = (title: string, requiredPlan: PlanType, description?: string) => {
    setUpgradeFeatureInfo({ title, requiredPlan, description });
    setUpgradeModalOpen(true);
  };

  const closeUpgradeModal = () => {
    setUpgradeModalOpen(false);
  };

  const limits = PLAN_LIMITS[plan];
  const subscription: SubscriptionState = {
    plan,
    isTrialActive,
    trialDaysLeft,
    trialEndsAt: '2026-08-08',
    maxFarms: limits.maxFarms,
    maxHectares: limits.maxHectares,
    maxUsers: limits.maxUsers,
  };

  return React.createElement(
    SubscriptionContext.Provider,
    {
      value: {
        subscription,
        setPlan,
        hasFeature,
        canAddFarm,
        canAddHectares,
        canAddUser,
        upgradeModalOpen,
        upgradeFeatureInfo,
        triggerUpgradeModal,
        closeUpgradeModal,
      }
    },
    children
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
