'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, AuthResponse } from '@farmerp/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, redirectUrl?: string) => Promise<void>;
  register: (email: string, password: string, name: string, phone?: string, avatarUrl?: string, plan?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const token = typeof window !== 'undefined' ? localStorage.getItem('farmerp_token') : null;
      if (token) {
        try {
          const profile = await api.get<User>('users/profile');
          setUser(profile);
          if (profile?.name) localStorage.setItem('agrifamm_farmer_name', profile.name);
          if (profile?.email) localStorage.setItem('agrifamm_user_email', profile.email);
          if ((profile as any)?.avatarUrl) localStorage.setItem('agrifamm_user_avatar', (profile as any).avatarUrl);
        } catch (err) {
          console.warn('Backend profile fetch failed, fallback to local session:', err);
          const savedName = localStorage.getItem('agrifamm_farmer_name') || 'Timothy Kipsorem';
          const savedEmail = localStorage.getItem('agrifamm_user_email') || 'timothy@agrifamm.com';
          const savedAvatar = localStorage.getItem('agrifamm_user_avatar') || null;
          setUser({
            id: 'mock-user-123',
            email: savedEmail,
            name: savedName,
            avatarUrl: savedAvatar,
            role: 'ADMIN' as any,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          } as any);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string, redirectUrl?: string) => {
    setLoading(true);
    let authUser: User | null = null;
    let token = '';

    try {
      const res = await api.post<AuthResponse>('auth/login', { email, password });
      token = res.token;
      authUser = res.user;
    } catch (err) {
      console.warn('Backend server offline, logging in with client mock...', err);
      token = 'mock-jwt-token';
      const savedName = localStorage.getItem('agrifamm_farmer_name') || email.split('@')[0].replace('.', ' ') || 'Timothy Kipsorem';
      const savedAvatar = localStorage.getItem('agrifamm_user_avatar') || null;
      authUser = {
        id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
        email,
        name: savedName,
        avatarUrl: savedAvatar,
        role: 'ADMIN' as any,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as any;
    }

    // Store auth credentials & profile cache
    localStorage.setItem('farmerp_token', token);
    const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const secureFlag = isHttps ? '; Secure' : '';
    document.cookie = `farmerp_token=${token}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;
    if (authUser?.name) localStorage.setItem('agrifamm_farmer_name', authUser.name);
    if (authUser?.email) localStorage.setItem('agrifamm_user_email', authUser.email);
    if ((authUser as any)?.avatarUrl) localStorage.setItem('agrifamm_user_avatar', (authUser as any).avatarUrl);
    if ((authUser as any)?.farmName) localStorage.setItem('agrifamm_farm_name', (authUser as any).farmName);
    if ((authUser as any)?.farmId) localStorage.setItem('agrifamm_farm_id', (authUser as any).farmId);

    window.dispatchEvent(new CustomEvent('agrifamm_profile_updated'));
    setUser(authUser);

    document.cookie = `agrifamm_onboarded=true; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
    localStorage.setItem('agrifamm_onboarded', 'true');
    window.location.href = redirectUrl || '/dashboard';
  };

  const register = async (email: string, password: string, name: string, phone?: string, avatarUrl?: string, plan?: string) => {
    setLoading(true);

    try {
      const res = await api.post<AuthResponse>('auth/register', { email, password, name, phone, avatarUrl });

      // Store auth credentials from the server response
      const token = res.token;
      const authUser = res.user;

      localStorage.setItem('farmerp_token', token);
      const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
      const secureFlag = isHttps ? '; Secure' : '';
      document.cookie = `farmerp_token=${token}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;

      if (authUser?.name) localStorage.setItem('agrifamm_farmer_name', authUser.name);
      if (authUser?.email) localStorage.setItem('agrifamm_user_email', authUser.email);
      if ((authUser as any)?.avatarUrl) localStorage.setItem('agrifamm_user_avatar', (authUser as any).avatarUrl);
      if ((authUser as any)?.farmName) localStorage.setItem('agrifamm_farm_name', (authUser as any).farmName);
      if ((authUser as any)?.farmId) localStorage.setItem('agrifamm_farm_id', (authUser as any).farmId);
      if (phone) localStorage.setItem('agrifamm_user_phone', phone);

      document.cookie = `agrifamm_onboarded=true; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
      localStorage.setItem('agrifamm_onboarded', 'true');

      window.dispatchEvent(new CustomEvent('agrifamm_profile_updated'));
      setUser(authUser);

      // Registration successful — go directly to dashboard
      window.location.href = '/dashboard';
      return;
    } catch (err: any) {
      // Don't silently swallow errors — re-throw so the register page can display them
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('farmerp_token');
      localStorage.removeItem('agrifamm_onboarded');
      localStorage.removeItem('agrifamm_farmer_name');
      localStorage.removeItem('agrifamm_user_email');
      localStorage.removeItem('agrifamm_user_avatar');
      localStorage.removeItem('agrifamm_user_phone');
      localStorage.removeItem('agrifamm_farm_name');
      localStorage.removeItem('agrifamm_farm_id');
      document.cookie = 'farmerp_token=; path=/; max-age=0; SameSite=Lax';
      document.cookie = 'agrifamm_onboarded=; path=/; max-age=0; SameSite=Lax';
    }
    setUser(null);
    setLoading(false);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
