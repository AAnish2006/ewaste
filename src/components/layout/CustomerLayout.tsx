import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { RoleSwitcherBar } from '../common/RoleSwitcherBar';
import { Button } from '../common/UI';
import { useMarketplace } from '../../context/MarketplaceContext';
import { cn } from '../../utils/cn';

const NAV_LINKS = [
  { to: '/', label: 'Explore', end: true },
  { to: '/collectors', label: 'Collectors' },
  { to: '/track', label: 'Track' },
  { to: '/dashboard', label: 'Dashboard' },
];

export const CustomerLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { setRole } = useMarketplace();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <RoleSwitcherBar />

      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            onClick={() => setRole('customer')}
            className="font-display text-xl font-extrabold tracking-tight text-[#064E3B] whitespace-nowrap shrink-0"
          >
            {BRAND.name}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'py-1 transition-colors whitespace-nowrap shrink-0 border-b-2',
                    isActive
                      ? 'text-[#064E3B] border-[#059669]'
                      : 'border-transparent hover:text-[#111827]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => navigate('/sell')}
            >
              Sell E-Waste
            </Button>
            <button
              type="button"
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'block px-3 py-2.5 rounded-lg text-sm font-medium',
                    isActive
                      ? 'bg-emerald-50 text-[#064E3B]'
                      : 'text-slate-600 hover:bg-slate-50'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Button
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/sell');
                }}
              >
                Sell Your E-Waste
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200/80 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <span className="font-display text-lg font-extrabold tracking-tight text-[#064E3B]">
              {BRAND.name}
            </span>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              Connecting Indian households and offices with verified local collectors and responsible recyclers.
            </p>
            <p className="text-xs text-slate-400">
              Interactive frontend prototype. All listings, verification statuses, payments, and environmental figures are fictional demo data.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#111827] mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/sell" className="hover:text-[#059669]">Sell Your E-Waste</Link></li>
              <li><Link to="/collectors" className="hover:text-[#059669]">Nearby Collectors</Link></li>
              <li><Link to="/quotations/lst-101" className="hover:text-[#059669]">Compare Quotes</Link></li>
              <li><Link to="/track" className="hover:text-[#059669]">Track Pickup</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#111827] mb-3">Demo Experiences</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <button onClick={() => { setRole('sourcer'); navigate('/sourcer'); }} className="hover:text-[#059669] cursor-pointer">
                  Collector Partner Portal
                </button>
              </li>
              <li>
                <button onClick={() => { setRole('recycler'); navigate('/recycler'); }} className="hover:text-[#059669] cursor-pointer">
                  B2B Recycler Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => { setRole('admin'); navigate('/admin'); }} className="hover:text-[#059669] cursor-pointer">
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#111827] mb-3">Service Cities</h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {BRAND.cities.join(' · ')}
            </p>
            <p className="text-xs text-slate-500 mt-3">{BRAND.supportEmail}</p>
            <p className="text-xs text-slate-500 tabular-nums">{BRAND.supportPhone}</p>
          </div>
        </div>
        <div className="border-t border-slate-100 py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>© 2026 {BRAND.legalName}</span>
          <span>Run locally with npm install && npm run dev</span>
        </div>
      </footer>
    </div>
  );
};
