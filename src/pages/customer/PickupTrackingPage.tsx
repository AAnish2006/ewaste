import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Phone,
  Truck,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import { formatDateShort, formatDateTime, formatINR, formatWeight } from '../../utils/format';
import { Button, Select, StatusText, Surface } from '../../components/common/UI';
import { SimulatedMap } from '../../components/common/SimulatedMap';

export const PickupTrackingPage: React.FC = () => {
  const { pickupId } = useParams();
  const navigate = useNavigate();
  const { pickups, advancePickupStage } = useMarketplace();

  const activePickup = useMemo(() => {
    if (pickupId) {
      return pickups.find((p) => p.id === pickupId) ?? pickups[0];
    }
    return pickups.find((p) => p.status !== 'completed') ?? pickups[0];
  }, [pickupId, pickups]);

  const completedCount = activePickup.timeline.filter((t) => t.completed).length;
  const pct = Math.round((completedCount / activePickup.timeline.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Pickup tracking
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Simulated live progress from confirmation to completed demo payout.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <Select
            value={activePickup.id}
            onChange={(e) => navigate(`/track/${e.target.value}`)}
            aria-label="Choose pickup to track"
          >
            {pickups.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id.toUpperCase()} — {p.listingTitle.slice(0, 32)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <SimulatedMap
            city={activePickup.city}
            originLabel="Your address"
            destinationLabel={activePickup.sourcerName.split(' ')[0]}
            heightClass="h-64"
          />

          <Surface className="p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 font-mono">
                  {activePickup.id.toUpperCase()} · OTP {activePickup.otpCode}
                </p>
                <h2 className="text-lg font-semibold text-[#111827] mt-0.5">
                  {activePickup.listingTitle}
                </h2>
              </div>
              <StatusText status={activePickup.status} />
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                <span>Progress</span>
                <span>{pct}% complete</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#059669] rounded-full transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            {/* 6-Stage Timeline */}
            <ol className="space-y-5 pt-2">
              {activePickup.timeline.map((step, idx) => (
                <li key={step.stage} className="flex items-start gap-4">
                  <div className="flex flex-col items-center shrink-0">
                    {step.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                    {idx < activePickup.timeline.length - 1 && (
                      <span
                        className={`w-px h-7 mt-1 ${
                          step.completed ? 'bg-emerald-300' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 -mt-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p
                        className={`text-sm font-semibold ${
                          step.completed ? 'text-[#111827]' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      {step.timestamp && (
                        <span className="text-xs text-slate-500 tabular-nums">
                          {formatDateTime(step.timestamp)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{step.note}</p>
                  </div>
                </li>
              ))}
            </ol>

            {activePickup.stage !== 'completed' && (
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Demo control: step forward to preview the next milestone.
                </p>
                <Button size="sm" onClick={() => advancePickupStage(activePickup.id)}>
                  Advance pickup stage
                </Button>
              </div>
            )}
          </Surface>
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <Surface className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#059669]" />
              Collection partner
            </h3>
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-[#111827]">{activePickup.sourcerName}</p>
              <p className="text-xs text-slate-500">{activePickup.city}</p>
              <p className="text-xs text-slate-600 tabular-nums inline-flex items-center gap-1.5 pt-1">
                <Phone className="w-3.5 h-3.5" />
                {activePickup.sourcerPhone}
              </p>
            </div>
          </Surface>

          <Surface className="p-6 space-y-3 text-sm">
            <h3 className="text-base font-semibold text-[#111827]">Pickup details</h3>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Category</span>
              <span className="text-[#111827]">{CATEGORY_MAP[activePickup.categoryId]?.name}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Scheduled</span>
              <span className="text-[#111827] tabular-nums text-right">
                {formatDateShort(activePickup.scheduledDate)} · {activePickup.timeSlot}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Est. weight</span>
              <span className="text-[#111827] tabular-nums">
                {formatWeight(activePickup.weightKg)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Address</span>
              <span className="text-[#111827] text-right max-w-[200px]">
                {activePickup.address}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-3 border-t border-slate-100">
              <span className="text-slate-500">Final / Agreed payout</span>
              <span className="text-lg font-bold text-[#059669] tabular-nums">
                {formatINR(activePickup.finalPrice)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-xs">
              <span className="text-slate-500">Payment status</span>
              <StatusText
                status={activePickup.paymentStatus}
                label={
                  activePickup.paymentStatus === 'processed_demo'
                    ? 'Settled (demo)'
                    : 'Awaiting collection'
                }
              />
            </div>
          </Surface>
        </aside>
      </div>
    </div>
  );
};
