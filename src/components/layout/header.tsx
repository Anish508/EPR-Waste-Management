'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useRole } from '@/context/role-context';
import { 
  Building2, 
  ShieldCheck, 
  Truck, 
  Recycle, 
  UserCheck, 
  Sun, 
  Moon, 
  Database,
  CheckCircle2,
  User,
  LogOut,
  KeyRound,
  Menu
} from 'lucide-react';

export function Header({ onOpenMobileMenu }: { onOpenMobileMenu?: () => void }) {
  const router = useRouter();
  const { user, logout, theme, toggleTheme, roleInfo } = useRole();

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN': return ShieldCheck;
      case 'COMPANY_ADMIN': return Building2;
      case 'COLLECTION_AGENCY': return Truck;
      case 'RECYCLER': return Recycle;
      case 'COMPLIANCE_OFFICER': return UserCheck;
      default: return User;
    }
  };

  const UserIcon = getRoleIcon(user?.role || 'SUPER_ADMIN');

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 sm:px-6 py-3 flex items-center justify-between transition-colors">
      {/* Mobile Menu & Active Organization */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {/* Mobile Menu Toggle */}
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm shrink-0"
          title="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 shadow-sm min-w-0">
          <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
            {user?.orgName || 'AquaPure Consumer Goods'}
          </span>
          <span className="hidden sm:inline bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono border border-emerald-500/30 font-bold shrink-0">
            EPR-ACTIVE
          </span>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/40 rounded-xl px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400">
          <Database className="w-3.5 h-3.5 text-blue-500" />
          <span>MS Fabric OneLake:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Synced
          </span>
        </div>
      </div>

      {/* Account Controls & Dedicated Login Page Link */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Dedicated Login Page Link */}
        <button
          onClick={() => router.push('/login')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold border border-emerald-200 dark:border-slate-700 transition-colors shadow-sm cursor-pointer"
        >
          <KeyRound className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden sm:inline">Switch Account / Login</span>
          <span className="sm:hidden">Login</span>
        </button>

        {/* Active User Avatar & Role Badge */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="flex flex-col text-right hidden lg:flex">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{user.name}</span>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">{user.email}</span>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-xl font-bold border ${roleInfo.badgeBg} flex items-center gap-1.5`}>
              <UserIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{user.role}</span>
            </span>

            {/* Explicit Logout Button */}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shadow-sm cursor-pointer ml-1"
              title="Logout to Login Page"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-sm cursor-pointer"
          title="Toggle Light / Dark Mode"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
        </button>
      </div>
    </header>
  );
}
