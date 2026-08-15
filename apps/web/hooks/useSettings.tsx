'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export type CurrencyOption = 'KSh' | '$' | 'EUR' | 'UGX' | 'TZS';
export type LanguageOption = 'en' | 'sw';
export type UnitSystemOption = 'metric' | 'imperial';
export type DateFormatOption = 'YYYY-MM-DD' | 'DD/MM/YYYY';

interface SettingsContextType {
  currency: CurrencyOption;
  setCurrency: (c: CurrencyOption) => void;
  language: LanguageOption;
  setLanguage: (l: LanguageOption) => void;
  unitSystem: UnitSystemOption;
  setUnitSystem: (u: UnitSystemOption) => void;
  dateFormat: DateFormatOption;
  setDateFormat: (d: DateFormatOption) => void;
  formatCurrency: (amount: number) => string;
  formatArea: (hectares: number) => string;
  t: (key: string) => string;
}

const TRANSLATIONS: Record<LanguageOption, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard',
    farms: 'Farm Estates',
    fields: 'Field Parcels',
    crops: 'Crop Cycles',
    livestock: 'Livestock Herd',
    equipment: 'Fleet & Equipment',
    inventory: 'Inputs & Store',
    finance: 'Financial Ledger',
    workforce: 'Workforce Roster',
    tasks: 'Task Dispatch',
    alerts: 'Telemetry Alerts',
    storage: 'Warehouses & Silos',
    agricopilot: 'AI CoPilot',
    digitaltwin: '3D Digital Twin',
    weather: 'Weather Station',
    reports: 'Reports & Export',
    settings: 'Settings',
    uploads: 'Photos & Uploads',
    loggedInAs: 'Logged in as',
    online: 'Online',
    logout: 'Sign Out / Logout',
  },
  sw: {
    dashboard: 'Dashibodi',
    farms: 'Mashamba',
    fields: 'Sehemu za Shamba',
    crops: 'Mazao',
    livestock: 'Mifugo',
    equipment: 'Mitambo na Vifaa',
    inventory: 'Akiba na Ghala',
    finance: 'Usimamizi wa Fedha',
    workforce: 'Wafanyakazi',
    tasks: 'Majukumu',
    alerts: 'Tahadhari',
    storage: 'Maghala na Silo',
    agricopilot: 'Mshauri wa AI',
    digitaltwin: 'Mfano wa 3D Shamba',
    weather: 'Hali ya Hewa',
    reports: 'Ripoti',
    settings: 'Mipangilio',
    uploads: 'Picha na Faili',
    loggedInAs: 'Umeingia kama',
    online: 'Upo Mtandaoni',
    logout: 'Ondoka / Logout',
  },
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyOption>('KSh');
  const [language, setLanguageState] = useState<LanguageOption>('en');
  const [unitSystem, setUnitSystemState] = useState<UnitSystemOption>('metric');
  const [dateFormat, setDateFormatState] = useState<DateFormatOption>('YYYY-MM-DD');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCurr = localStorage.getItem('agrifamm_currency') as CurrencyOption;
      const savedLang = localStorage.getItem('agrifamm_language') as LanguageOption;
      const savedUnits = localStorage.getItem('agrifamm_units') as UnitSystemOption;
      const savedDateFormat = localStorage.getItem('agrifamm_date_format') as DateFormatOption;

      if (savedCurr) setCurrencyState(savedCurr);
      if (savedLang) setLanguageState(savedLang);
      if (savedUnits) setUnitSystemState(savedUnits);
      if (savedDateFormat) setDateFormatState(savedDateFormat);
    }
  }, []);

  const setCurrency = useCallback((c: CurrencyOption) => {
    setCurrencyState(c);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_currency', c);
      window.dispatchEvent(new CustomEvent('agrifamm_settings_updated'));
    }
  }, []);

  const setLanguage = useCallback((l: LanguageOption) => {
    setLanguageState(l);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_language', l);
      window.dispatchEvent(new CustomEvent('agrifamm_settings_updated'));
    }
  }, []);

  const setUnitSystem = useCallback((u: UnitSystemOption) => {
    setUnitSystemState(u);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_units', u);
      window.dispatchEvent(new CustomEvent('agrifamm_settings_updated'));
    }
  }, []);

  const setDateFormat = useCallback((d: DateFormatOption) => {
    setDateFormatState(d);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_date_format', d);
      window.dispatchEvent(new CustomEvent('agrifamm_settings_updated'));
    }
  }, []);

  const formatCurrency = useCallback((amount: number): string => {
    const formatted = amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (currency === 'KSh') return `KSh ${formatted}`;
    if (currency === '$') return `$${formatted}`;
    if (currency === 'EUR') return `€${formatted}`;
    if (currency === 'UGX') return `UGX ${formatted}`;
    if (currency === 'TZS') return `TZS ${formatted}`;
    return `${currency} ${formatted}`;
  }, [currency]);

  const formatArea = useCallback((hectares: number): string => {
    if (unitSystem === 'imperial') {
      const acres = (hectares * 2.47105).toFixed(1);
      return `${acres} Acres`;
    }
    return `${hectares.toFixed(1)} Ha`;
  }, [unitSystem]);

  const t = useCallback((key: string): string => {
    const translationObj = TRANSLATIONS[language] || TRANSLATIONS.en;
    return translationObj[key] || key;
  }, [language]);

  return (
    <SettingsContext.Provider
      value={{
        currency,
        setCurrency,
        language,
        setLanguage,
        unitSystem,
        setUnitSystem,
        dateFormat,
        setDateFormat,
        formatCurrency,
        formatArea,
        t,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
