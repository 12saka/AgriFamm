// User Roles
export type UserRole = 'ADMIN' | 'MANAGER' | 'WORKER';

// User Entity
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

// Farm Entity
export interface Farm {
  id: string;
  name: string;
  location: string;
  size: number; // in hectares
  description?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

// Field Entity
export interface Field {
  id: string;
  name: string;
  farmId: string;
  size: number; // in hectares
  cropType?: string;
  status: 'ACTIVE' | 'FALLOW' | 'PREPARING';
  createdAt: string;
  updatedAt: string;
}

// Crop Entity
export interface Crop {
  id: string;
  name: string;
  variety?: string;
  fieldId: string;
  status: 'PLANTED' | 'GROWING' | 'HARVESTED' | 'FAILED';
  plantedAt: string;
  harvestedAt?: string;
  expectedYield?: number; // in kilograms
  actualYield?: number; // in kilograms
  createdAt: string;
  updatedAt: string;
}

// Livestock Entity
export interface Livestock {
  id: string;
  tagId: string;
  type: string; // e.g. Cattle, Sheep, Poultry
  breed?: string;
  status: 'HEALTHY' | 'SICK' | 'SOLD' | 'DECEASED';
  farmId: string;
  birthDate: string;
  weight?: number; // in kg
  createdAt: string;
  updatedAt: string;
}

// Storage Entity
export interface Storage {
  id: string;
  name: string; // e.g., Silo A, Cold Room B
  type: 'SILO' | 'COLD_STORAGE' | 'WAREHOUSE' | 'BARN';
  capacity: number; // capacity unit
  capacityUnit: string; // e.g. kg, liters, tons
  farmId: string;
  createdAt: string;
  updatedAt: string;
}

// Inventory Entity
export interface Inventory {
  id: string;
  name: string;
  category: 'SEED' | 'FERTILIZER' | 'PESTICIDE' | 'FEED' | 'FUEL' | 'HARVESTED_CROP' | 'OTHER';
  quantity: number;
  unit: string; // e.g. bags, liters, kg
  storageId?: string;
  farmId: string;
  createdAt: string;
  updatedAt: string;
}

// Finance Transaction
export interface Finance {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  category: 'CROP_SALES' | 'LIVESTOCK_SALES' | 'EQUIPMENT_PURCHASE' | 'LABOR_COSTS' | 'SUPPLIES' | 'UTILITIES' | 'OTHER';
  amount: number;
  date: string;
  description?: string;
  farmId: string;
  createdAt: string;
  updatedAt: string;
}

// Equipment Entity
export interface Equipment {
  id: string;
  name: string;
  type: string; // e.g., Tractor, Harvester
  status: 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE' | 'BROKEN';
  farmId: string;
  lastServiceDate?: string;
  nextServiceDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Workforce Member
export interface Workforce {
  id: string;
  userId?: string; // Optional if linked to a User account
  name: string;
  role: 'FARM_HAND' | 'TRACTOR_DRIVER' | 'AGRONOMIST' | 'VETERINARIAN' | 'SUPERVISOR';
  status: 'ACTIVE' | 'ON_LEAVE' | 'INACTIVE';
  phone?: string;
  farmId: string;
  createdAt: string;
  updatedAt: string;
}

// Notification Entity
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'ALERT';
  read: boolean;
  userId: string;
  createdAt: string;
}

// API Utilities
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
