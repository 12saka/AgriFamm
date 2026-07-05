import React from 'react';
import '../styles/globals.css';
import { AuthProvider } from '../hooks/useAuth';

export const metadata = {
  title: 'AgriFamm - Smart Farm Management System',
  description: 'Manage crops, livestock, warehouse storage, inventory, finances, employees, and analytics from a centralized intelligent dashboard.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
