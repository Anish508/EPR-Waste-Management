'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '@/types';

export interface UserAccount {
  email: string;
  name: string;
  role: UserRole;
  orgName?: string;
}

export const QUICK_CREDENTIALS: UserAccount[] = [
  { email: 'admin@circulariq.io', name: 'Sarah Jenkins', role: 'SUPER_ADMIN', orgName: 'CircularIQ Governance' },
  { email: 'david.m@aquapure.com', name: 'David Miller', role: 'COMPANY_ADMIN', orgName: 'AquaPure Consumer Goods' },
  { email: 'rajesh@ecologistics.com', name: 'Rajesh Kumar', role: 'COLLECTION_AGENCY', orgName: 'EcoLogistics Waste Solutions' },
  { email: 'elena@repoly.com', name: 'Elena Rostova', role: 'RECYCLER', orgName: 'RePoly CleanTech Industries' },
  { email: 'aris.vance@cpcb.gov.in', name: 'Dr. Aris Vance', role: 'COMPLIANCE_OFFICER', orgName: 'CPCB Regulatory Office' },
];

interface RoleContextType {
  role: UserRole;
  user: UserAccount | null;
  loginAsUser: (account: UserAccount) => Promise<void>;
  logout: () => Promise<void>;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  roleInfo: {
    title: string;
    description: string;
    color: string;
    badgeBg: string;
  };
}

const roleDetails: Record<UserRole, { title: string; description: string; color: string; badgeBg: string }> = {
  SUPER_ADMIN: {
    title: 'Super Admin (Platform Owner)',
    description: 'System-wide governance, material masters, global compliance & analytics',
    color: 'text-purple-600 dark:text-purple-400',
    badgeBg: 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30'
  },
  COMPANY_ADMIN: {
    title: 'Company Admin (Brand Owner)',
    description: 'Manage EPR targets, product packaging SKUs, request waste collection',
    color: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
  },
  COLLECTION_AGENCY: {
    title: 'Collection Agency',
    description: 'Log waste collections, GPS check-ins, weight records & manifests',
    color: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30'
  },
  RECYCLER: {
    title: 'Recycler Portal',
    description: 'Process incoming waste, track recovery %, issue recycling certificates',
    color: 'text-cyan-600 dark:text-cyan-400',
    badgeBg: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/30'
  },
  COMPLIANCE_OFFICER: {
    title: 'Compliance Officer (Auditor & Regulatory)',
    description: 'Audit certificates, verify EPR compliance %, state & industry rankings',
    color: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30'
  }
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(QUICK_CREDENTIALS[0]);
  const [role, setRoleState] = useState<UserRole>('SUPER_ADMIN');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const loginAsUser = async (account: UserAccount) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: account.email, role: account.role }),
      });
      if (res.ok) {
        setUser(account);
        setRoleState(account.role);
      }
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    document.documentElement.classList.add('dark');
    loginAsUser(QUICK_CREDENTIALS[0]);
  }, []);

  return (
    <RoleContext.Provider 
      value={{ 
        role, 
        user,
        loginAsUser, 
        logout,
        theme, 
        toggleTheme,
        roleInfo: roleDetails[role] 
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
