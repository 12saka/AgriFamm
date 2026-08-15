import React from 'react';
import { Inter, Manrope } from 'next/font/google';
import '../styles/globals.css';
import { AuthProvider } from '../hooks/useAuth';
import { SubscriptionProvider } from '../hooks/useSubscription';
import { OfflineSyncProvider } from '../hooks/useOfflineSync';
import { EcosystemProvider } from '../hooks/useEcosystem';
import { ToastProvider } from '@farmerp/ui';
import AIAssistant from '../components/ai/AIAssistant';

import { SettingsProvider } from '../hooks/useSettings';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata = {
  title: 'AgriFamm - Enterprise Farm Management & Intelligence System',
  description: 'Manage crops, livestock, warehouse storage, inventory, finances, employees, and analytics from a centralized intelligent dashboard.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <AuthProvider>
          <SubscriptionProvider>
            <OfflineSyncProvider>
              <EcosystemProvider>
                <SettingsProvider>
                  <ToastProvider>
                    {children}
                    <AIAssistant />
                  </ToastProvider>
                </SettingsProvider>
              </EcosystemProvider>
            </OfflineSyncProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
