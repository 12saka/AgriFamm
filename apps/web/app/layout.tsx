import React from 'react';
import { Inter, Manrope } from 'next/font/google';
import '../styles/globals.css';
import { AuthProvider } from '../hooks/useAuth';
import AIAssistant from '../components/ai/AIAssistant';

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

export const metadata = {
  title: 'AgriFamm - Smart Farm Management System',
  description: 'Manage crops, livestock, warehouse storage, inventory, finances, employees, and analytics from a centralized intelligent dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <AuthProvider>
          {children}
          <AIAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}

