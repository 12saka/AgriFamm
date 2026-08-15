'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export interface Transaction {
  id: string;
  date: string;
  category: 'Crop Sales' | 'Livestock Sales' | 'Seeds' | 'Fertiliser' | 'Herbicides' | 'Labour' | 'Feed' | 'Veterinary' | 'Fuel' | 'Equipment' | 'General';
  description: string;
  type: 'Income' | 'Expense';
  amount: number;
  relatedEntityId?: string;
}

export interface FinancialOverview {
  incomeToday: number;
  expensesToday: number;
  netProfit: number;
  outstandingPayments: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  profitMargin: number;
}

export interface CropRecord {
  id: string;
  farm: string;
  field: string;
  cropName: string;
  variety: string;
  areaAcres: number;
  plantingDate: string;
  expectedHarvest: string;
  growthStage: 'Planning' | 'Land Preparation' | 'Planting' | 'Fertiliser' | 'Weeding' | 'Pest Monitoring' | 'Top Dressing' | 'Harvest' | 'Storage' | 'Selling' | 'Flowering' | 'Vegetative';
  health: 'Healthy' | 'Moderate Stress' | 'High Disease Risk';
  rainfallMm: number;
  expectedYieldTons: number;
}

export interface LivestockRecord {
  id: string;
  tag: string;
  breed: string;
  ageYears: number;
  weightKg: number;
  milkLitersPerDay: number;
  vaccinationStatus: 'Completed' | 'Pending' | 'Overdue';
  pregnancyMonths: number | null;
  healthStatus: 'Excellent' | 'Under Treatment' | 'Quarantine';
}

export interface ActivityRecord {
  id: string;
  date: string;
  activityName: string;
  workerName: string;
  cost: number;
  durationHours: number;
  status: 'Completed' | 'In Progress' | 'Scheduled';
  linkedEntityId?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Seeds' | 'Fertiliser' | 'Feeds' | 'Pesticides' | 'Tools' | 'Packaging';
  stockQuantity: number;
  unit: string;
  reorderThreshold: number;
}

export interface SmartNotification {
  id: string;
  type: 'Weather' | 'Pest' | 'Market' | 'Irrigation' | 'Harvest' | 'Livestock' | 'Finance' | 'Inventory' | 'Equipment';
  title: string;
  message: string;
  actionRequired?: string;
  timestamp: string;
}

interface EcosystemContextType {
  transactions: Transaction[];
  financials: FinancialOverview;
  crops: CropRecord[];
  livestock: LivestockRecord[];
  activities: ActivityRecord[];
  inventory: InventoryItem[];
  notifications: SmartNotification[];
  recordActivity: (activity: Omit<ActivityRecord, 'id'>, cost?: number, seedInventoryItem?: string, seedUsedQty?: number) => void;
  recordCropSale: (cropId: string, bags: number, pricePerBag: number, buyer: string) => void;
  recordLivestockSale: (animalId: string, milkLiters: number, pricePerLiter: number) => void;
  recordAnimalDelivery: (damId: string, outcome: 'Alive' | 'Stillborn', calfTag?: string, weightKg?: number) => void;
}

const EcosystemContext = createContext<EcosystemContextType | undefined>(undefined);

export const EcosystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 'TRX-101', date: new Date().toISOString().split('T')[0], category: 'Crop Sales', description: 'ABC Millers - 500 Maize Bags', type: 'Income', amount: 2400000 },
    { id: 'TRX-102', date: new Date().toISOString().split('T')[0], category: 'Fertiliser', description: 'DAP 50kg bags (10 Bags)', type: 'Expense', amount: 35000 },
  ]);

  useEffect(() => {
    async function loadFinance() {
      try {
        const data: any = await api.get('finance');
        if (Array.isArray(data)) {
          const mapped: Transaction[] = data.map((t: any) => ({
            id: t.id,
            date: t.date ? new Date(t.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            category: t.category || 'General',
            description: t.description || 'Transaction Record',
            type: t.type === 'INCOME' ? 'Income' : 'Expense',
            amount: t.amount || 0,
          }));
          setTransactions(mapped);
        }
      } catch (e) {
        console.warn('Backend fetch finance transactions failed, using defaults:', e);
      }
    }
    loadFinance();
  }, []);

  const [crops, setCrops] = useState<CropRecord[]>([
    {
      id: 'CROP-MAIZE-01',
      farm: 'Green Farm',
      field: 'Field A',
      cropName: 'Maize',
      variety: 'DK8031',
      areaAcres: 3,
      plantingDate: '2026-03-12',
      expectedHarvest: '2026-07-25',
      growthStage: 'Flowering',
      health: 'Healthy',
      rainfallMm: 420,
      expectedYieldTons: 180,
    },
  ]);

  const [livestock, setLivestock] = useState<LivestockRecord[]>([
    {
      id: 'LV-001',
      tag: 'COW-001',
      breed: 'Friesian',
      ageYears: 3,
      weightKg: 480,
      milkLitersPerDay: 22,
      vaccinationStatus: 'Completed',
      pregnancyMonths: 7,
      healthStatus: 'Excellent',
    },
  ]);

  const [activities, setActivities] = useState<ActivityRecord[]>([
    { id: 'ACT-01', date: '2026-03-12', activityName: 'Planting Maize DK8031', workerName: 'Peter', cost: 5000, durationHours: 6, status: 'Completed' },
  ]);

  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 'INV-01', name: 'DAP Fertiliser', category: 'Fertiliser', stockQuantity: 8, unit: 'Bags', reorderThreshold: 10 },
    { id: 'INV-02', name: 'DK8031 Maize Seed', category: 'Seeds', stockQuantity: 4, unit: 'Bags', reorderThreshold: 5 },
    { id: 'INV-03', name: 'Dairy Pellets Feed', category: 'Feeds', stockQuantity: 15, unit: 'Bags', reorderThreshold: 12 },
  ]);

  const [notifications, setNotifications] = useState<SmartNotification[]>([
    { id: 'NOTIF-1', type: 'Weather', title: 'Rain Expected in 2 Days', message: '42mm rain forecasted. Delay top-dressing irrigation.', actionRequired: 'Delay Irrigation', timestamp: '10m ago' },
    { id: 'NOTIF-2', type: 'Inventory', title: 'Fertiliser Stock Low', message: 'DAP Fertiliser stock is 8 bags (below 10 bags threshold).', actionRequired: 'Order DAP', timestamp: '1h ago' },
    { id: 'NOTIF-3', type: 'Livestock', title: 'Calving Preparation Due', message: 'COW-001 is at 7 Months pregnancy. Prepare Nursery Pen 3.', actionRequired: 'Inspect Pen', timestamp: '3h ago' },
  ]);

  const incomeToday = transactions
    .filter(t => t.type === 'Income' && t.date === new Date().toISOString().split('T')[0])
    .reduce((sum, t) => sum + t.amount, 0);

  const expensesToday = transactions
    .filter(t => t.type === 'Expense' && t.date === new Date().toISOString().split('T')[0])
    .reduce((sum, t) => sum + t.amount, 0);

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;

  const financials: FinancialOverview = {
    incomeToday,
    expensesToday,
    netProfit,
    outstandingPayments: 8000,
    monthlyRevenue: 250000,
    monthlyExpenses: 165000,
    profitMargin,
  };

  const recordActivity = (
    activityData: Omit<ActivityRecord, 'id'>,
    cost?: number,
    seedInventoryItem?: string,
    seedUsedQty?: number
  ) => {
    const actId = `ACT-${Math.floor(100 + Math.random() * 900)}`;
    const newAct: ActivityRecord = { ...activityData, id: actId };
    setActivities(prev => [newAct, ...prev]);

    if (cost && cost > 0) {
      const newTrx: Transaction = {
        id: `TRX-${Math.floor(100 + Math.random() * 900)}`,
        date: new Date().toISOString().split('T')[0],
        category: 'Labour',
        description: `Labour Cost: ${activityData.activityName} (${activityData.workerName})`,
        type: 'Expense',
        amount: cost,
      };
      setTransactions(prev => [newTrx, ...prev]);
    }

    if (seedInventoryItem && seedUsedQty) {
      setInventory(prev =>
        prev.map(item => {
          if (item.name.toLowerCase().includes(seedInventoryItem.toLowerCase())) {
            const newQty = Math.max(0, item.stockQuantity - seedUsedQty);
            if (newQty <= item.reorderThreshold) {
              setNotifications(n => [
                {
                  id: `NOTIF-${Date.now()}`,
                  type: 'Inventory',
                  title: `Low Stock Alert: ${item.name}`,
                  message: `${item.name} quantity dropped to ${newQty} ${item.unit} (below threshold of ${item.reorderThreshold}).`,
                  actionRequired: 'Reorder Input',
                  timestamp: 'Just now',
                },
                ...n,
              ]);
            }
            return { ...item, stockQuantity: newQty };
          }
          return item;
        })
      );
    }
  };

  const recordCropSale = (cropId: string, bags: number, pricePerBag: number, buyer: string) => {
    const totalAmount = bags * pricePerBag;
    const newTrx: Transaction = {
      id: `TRX-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      category: 'Crop Sales',
      description: `${buyer} - ${bags} Bags Harvest Sale`,
      type: 'Income',
      amount: totalAmount,
      relatedEntityId: cropId,
    };
    setTransactions(prev => [newTrx, ...prev]);
    setCrops(prev => prev.map(c => (c.id === cropId ? { ...c, growthStage: 'Selling' } : c)));
  };

  const recordLivestockSale = (animalId: string, milkLiters: number, pricePerLiter: number) => {
    const totalAmount = milkLiters * pricePerLiter;
    const newTrx: Transaction = {
      id: `TRX-${Math.floor(100 + Math.random() * 900)}`,
      date: new Date().toISOString().split('T')[0],
      category: 'Livestock Sales',
      description: `Milk Sale: ${milkLiters} Liters @ KSh ${pricePerLiter}`,
      type: 'Income',
      amount: totalAmount,
      relatedEntityId: animalId,
    };
    setTransactions(prev => [newTrx, ...prev]);
  };

  const recordAnimalDelivery = (damId: string, outcome: 'Alive' | 'Stillborn', calfTag?: string, weightKg?: number) => {
    if (outcome === 'Alive' && calfTag) {
      const newCalf: LivestockRecord = {
        id: `LV-${Math.floor(100 + Math.random() * 900)}`,
        tag: calfTag,
        breed: 'Friesian Calf',
        ageYears: 0,
        weightKg: weightKg || 36,
        milkLitersPerDay: 0,
        vaccinationStatus: 'Pending',
        pregnancyMonths: null,
        healthStatus: 'Excellent',
      };
      setLivestock(prev => [newCalf, ...prev]);
    }
    setLivestock(prev => prev.map(l => (l.tag === damId ? { ...l, pregnancyMonths: null } : l)));
  };

  return React.createElement(
    EcosystemContext.Provider,
    {
      value: {
        transactions,
        financials,
        crops,
        livestock,
        activities,
        inventory,
        notifications,
        recordActivity,
        recordCropSale,
        recordLivestockSale,
        recordAnimalDelivery,
      }
    },
    children
  );
};

export const useEcosystem = () => {
  const context = useContext(EcosystemContext);
  if (!context) throw new Error('useEcosystem must be used within an EcosystemProvider');
  return context;
};
