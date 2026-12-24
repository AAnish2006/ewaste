import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { UserRole } from '../../types';
import { cn } from '../../utils/cn';

const ROLES: { id: UserRole; label: string; path: string }[] = [
  { id: 'customer', label: 'Customer', path: '/' },
  { id: 'sourcer', label: 'Collector', path: '/sourcer' },
  { id: 'recycler', label: 'Recycler', path: '/recycler' },
  { id: 'admin', label: 'Admin', path: '/admin' },
];

export const RoleSwitcherBar: React.FC = () => {
  const { role, setRole, resetDemoData } = useMarketplace();
  const navigate = useNavigate();

  const handleSwitch = (target: (typeof ROLES)[number]) => {
    setRole(target.id);
    navigate(target.path);
  };

  return (
    <div className="bg-[#064E3B] text-emerald-50 border-b border-emerald-950/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
        <span className="text-xs text-emerald-200 whitespace-nowrap shrink-0 hidden sm:inline">
          Frontend prototype · Demo data only
        </span>

        <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="Switch demo role">
          {ROLES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={role === item.id}
              onClick={() => handleSwitch(item)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                role === item.id
                  ? 'bg-white text-[#064E3B]'
                  : 'text-emerald-100/85 hover:text-white hover:bg-white/10'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            navigate('/');
          }}
          className="hidden md:inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset demo
        </button>
      </div>
    </div>
  );
};
