import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { RoleSwitcherBar } from '../common/RoleSwitcherBar';
import { cn } from '../../utils/cn';

export interface SidebarItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

interface DashboardLayoutProps {
  portalLabel: string;
  accountName: string;
  accountMeta: string;
  navItems: SidebarItem[];
  headerAction?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  portalLabel,
  accountName,
  accountMeta,
  navItems,
  headerAction,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <RoleSwitcherBar />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-slate-200/80 min-h-[calc(100vh-37px)]">
          <div className="px-6 py-5 border-b border-slate-100">
            <Link
              to="/"
              className="font-display text-xl font-extrabold tracking-tight text-[#064E3B] block"
            >
              {BRAND.name}
            </Link>
            <p className="text-xs text-slate-500 mt-1">{portalLabel}</p>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-emerald-50 text-[#064E3B]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#111827]'
                  )
                }
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <div className="px-3 py-2.5 rounded-xl bg-slate-50">
              <p className="text-sm font-medium text-[#111827] truncate">{accountName}</p>
              <p className="text-xs text-slate-500 truncate mt-0.5">{accountMeta}</p>
            </div>
          </div>
        </aside>

        {/* Mobile drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          >
            <aside
              className="w-72 max-w-[82vw] bg-white h-full flex flex-col shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-display text-lg font-extrabold text-[#064E3B]">
                    {BRAND.name}
                  </span>
                  <p className="text-xs text-slate-500">{portalLabel}</p>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-emerald-50 text-[#064E3B]'
                          : 'text-slate-600 hover:bg-slate-50'
                      )
                    }
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Viewport */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <span className="text-sm font-semibold text-[#111827] truncate block">
                  {portalLabel}
                </span>
                <span className="text-xs text-slate-500 truncate hidden sm:block">
                  {accountName} · Demo environment
                </span>
              </div>
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
