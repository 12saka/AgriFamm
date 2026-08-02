'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface OfflineSyncStatus {
  isOnline: boolean;
  pendingSyncCount: number;
  lastSyncedAt: string | null;
}

interface OfflineSyncContextType {
  status: OfflineSyncStatus;
  enqueueOfflineAction: (actionType: string, payload: any) => void;
  syncNow: () => Promise<void>;
}

const OfflineSyncContext = createContext<OfflineSyncContextType | undefined>(undefined);

export const OfflineSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [pendingQueue, setPendingQueue] = useState<Array<{ type: string; payload: any; timestamp: string }>>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);

      const handleOnline = () => {
        setIsOnline(true);
        triggerAutoSync();
      };
      const handleOffline = () => {
        setIsOnline(false);
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      const savedQueue = localStorage.getItem('agrifamm_offline_queue');
      if (savedQueue) {
        try {
          setPendingQueue(JSON.parse(savedQueue));
        } catch (e) {
          console.error(e);
        }
      }

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  const enqueueOfflineAction = (actionType: string, payload: any) => {
    const newAction = { type: actionType, payload, timestamp: new Date().toISOString() };
    const updatedQueue = [...pendingQueue, newAction];
    setPendingQueue(updatedQueue);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrifamm_offline_queue', JSON.stringify(updatedQueue));
    }

    if (isOnline) {
      triggerAutoSync();
    }
  };

  const triggerAutoSync = async () => {
    if (pendingQueue.length === 0) return;
    await new Promise(resolve => setTimeout(resolve, 800));
    setPendingQueue([]);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastSyncedAt(now);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agrifamm_offline_queue');
    }
  };

  const syncNow = async () => {
    await triggerAutoSync();
  };

  return React.createElement(
    OfflineSyncContext.Provider,
    {
      value: {
        status: {
          isOnline,
          pendingSyncCount: pendingQueue.length,
          lastSyncedAt,
        },
        enqueueOfflineAction,
        syncNow,
      }
    },
    children
  );
};

export const useOfflineSync = () => {
  const context = useContext(OfflineSyncContext);
  if (!context) throw new Error('useOfflineSync must be used within an OfflineSyncProvider');
  return context;
};
