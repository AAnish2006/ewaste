import React, { useMemo, useState } from 'react';
import { Truck } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Pickup } from '../../types';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import { Button, EmptyState, StatusText, Surface } from '../../components/common/UI';
import { cn } from '../../utils/cn';

const TABS: { id: Pickup['status']; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

export const PickupManagementPage: React.FC = () => {
  const { pickups, advancePickupStage } = useMarketplace();
  const [activeTab, setActiveTab] = useState<Pickup['status']>('in_progress');

  const filtered = useMemo(
    () => pickups.filter((p) => p.status === activeTab),
    [activeTab, pickups]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Pickup management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Update simulated pickup statuses here — changes reflect instantly in Customer tracking.
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto scrollbar-none w-fit max-w-full">
        {TABS.map((t) => {
          const count = pickups.filter((p) => p.status === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
                activeTab === t.id
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-slate-600 hover:text-[#111827]'
              )}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Truck className="w-5 h-5" />}
          title={`No ${activeTab.replace('_', ' ')} pickups`}
          description="Advance pickups from earlier tabs to move them into this stage."
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((p) => (
            <Surface key={p.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono">{p.id.toUpperCase()}</span>
                  <span>·</span>
                  <span>{p.city}</span>
                  <span>·</span>
                  <StatusText status={p.stage} />
                </div>
                <h3 className="text-base font-semibold text-[#111827]">{p.listingTitle}</h3>
                <p className="text-xs text-slate-600">
                  {p.customerName} ({p.customerPhone}) · {p.address}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {formatDateShort(p.scheduledDate)} · {p.timeSlot} · {formatWeight(p.weightKg)}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100 justify-between lg:justify-end">
                <div className="text-left lg:text-right">
                  <span className="text-xs text-slate-500 block">Agreed value</span>
                  <span className="text-lg font-bold text-[#111827] tabular-nums">
                    {formatINR(p.finalPrice)}
                  </span>
                </div>
                {p.status !== 'completed' && (
                  <Button size="sm" onClick={() => advancePickupStage(p.id)}>
                    Advance status
                  </Button>
                )}
              </div>
            </Surface>
          ))}
        </div>
      )}
    </div>
  );
};
