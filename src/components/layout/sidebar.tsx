'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRole } from '@/context/role-context';
import { UserRole } from '@/types';
import {
  LayoutDashboard,
  Building2,
  Boxes,
  PackageCheck,
  Truck,
  Recycle,
  ShieldCheck,
  Leaf,
  Flame,
  FileSpreadsheet,
  UploadCloud,
  Database,
  Globe2,
  Shield,
  ChevronLeft,
  ChevronRight,
  X,
  Bot
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: any;
  badge?: string;
  category: 'Overview' | 'Operations' | 'Compliance' | 'Analytics' | 'Administration';
  allowedRoles: UserRole[];
}

const navigationItems: NavItem[] = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: LayoutDashboard, 
    badge: 'KPI',
    category: 'Overview',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COLLECTION_AGENCY', 'RECYCLER', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Company & EPR', 
    href: '/company', 
    icon: Building2,
    category: 'Operations',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Products & SKUs', 
    href: '/products', 
    icon: PackageCheck,
    category: 'Operations',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN']
  },
  { 
    name: 'Waste Collection', 
    href: '/collections', 
    icon: Truck, 
    badge: 'Ops',
    category: 'Operations',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COLLECTION_AGENCY', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Recycler Portal', 
    href: '/recycling', 
    icon: Recycle,
    category: 'Operations',
    allowedRoles: ['SUPER_ADMIN', 'RECYCLER', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'EPR Compliance', 
    href: '/compliance', 
    icon: ShieldCheck, 
    badge: 'CPCB',
    category: 'Compliance',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Sustainability', 
    href: '/sustainability', 
    icon: Leaf,
    category: 'Compliance',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Carbon Intelligence', 
    href: '/carbon', 
    icon: Flame, 
    badge: 'CO₂',
    category: 'Compliance',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Reports & Exports', 
    href: '/reports', 
    icon: FileSpreadsheet,
    category: 'Analytics',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COLLECTION_AGENCY', 'RECYCLER', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Data Governance', 
    href: '/governance', 
    icon: Database, 
    badge: 'Fabric',
    category: 'Analytics',
    allowedRoles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'AI Data Analyst', 
    href: '/ai-analyst', 
    icon: Bot, 
    badge: 'Snowflake',
    category: 'Analytics',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER']
  },
  { 
    name: 'Material Master', 
    href: '/materials', 
    icon: Boxes,
    category: 'Administration',
    allowedRoles: ['SUPER_ADMIN']
  },
  { 
    name: 'Upload Center', 
    href: '/uploads', 
    icon: UploadCloud,
    category: 'Administration',
    allowedRoles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COLLECTION_AGENCY', 'RECYCLER']
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ isCollapsed, setIsCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const { role, roleInfo } = useRole();

  const categories = ['Overview', 'Operations', 'Compliance', 'Analytics', 'Administration'] as const;

  const permittedItems = navigationItems.filter(item => item.allowedRoles.includes(role));

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className={`p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between ${isCollapsed ? 'px-2 flex-col gap-2' : ''}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
              <Globe2 className="w-5 h-5 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="font-extrabold text-slate-950 dark:text-white text-base tracking-tight flex items-center gap-1.5">
                  GreenLoop
                </h1>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold tracking-tight">EPR & Sustainability</p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex p-1.5 rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg border border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* RBAC Active Role Banner */}
        {!isCollapsed && (
          <div className="mx-3 my-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/60 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-700 dark:text-slate-300 tracking-wider flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> RBAC Role
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-500/30">
                Enforced
              </span>
            </div>
            <p className={`text-xs font-bold mt-1 ${roleInfo.color}`}>{roleInfo.title}</p>
          </div>
        )}

        {/* Categorized RBAC Navigation Links */}
        <nav className="px-2 space-y-4 py-2 overflow-y-auto max-h-[calc(100vh-230px)]">
          {categories.map((cat) => {
            const items = permittedItems.filter((i) => i.category === cat);
            if (items.length === 0) return null;

            return (
              <div key={cat} className="space-y-1">
                {!isCollapsed && (
                  <p className="px-3 text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                    {cat}
                  </p>
                )}
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (pathname === '/' && item.href === '/dashboard');

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center ${isCollapsed ? 'justify-center py-2.5' : 'justify-between px-3 py-2'} rounded-xl text-xs transition-all ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 font-extrabold shadow-sm'
                          : 'text-slate-800 dark:text-slate-300 font-semibold hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                      title={isCollapsed ? item.name : undefined}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400'}`} />
                        {!isCollapsed && <span>{item.name}</span>}
                      </div>
                      {!isCollapsed && item.badge && (
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                            isActive
                              ? 'bg-emerald-200 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-500/40'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/40 text-[11px] text-slate-700 dark:text-slate-400 space-y-1">
          <p className="font-bold text-slate-900 dark:text-slate-200">Modules: {permittedItems.length} / {navigationItems.length}</p>
          <p className="text-[10px] text-slate-600 dark:text-slate-500 font-mono font-semibold">MySQL $\rightarrow$ Fabric $\rightarrow$ Power BI $\rightarrow$ Snowflake</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-300 h-screen sticky top-0 shrink-0 transition-all duration-200 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}>
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          ></div>
          <aside className="relative w-72 max-w-[80vw] bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-300 h-full border-r border-slate-200 dark:border-slate-800 shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
