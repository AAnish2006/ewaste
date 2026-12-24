import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import { Pickup } from '../../types';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import { Button, Field, Input, Surface, Textarea } from '../../components/common/UI';
import { cn } from '../../utils/cn';

const TIME_SLOTS = [
  '9:00 AM – 11:00 AM',
  '11:00 AM – 1:00 PM',
  '2:00 PM – 4:00 PM',
  '4:00 PM – 6:00 PM',
  '6:00 PM – 8:00 PM',
];

export const PickupSchedulingPage: React.FC = () => {
  const { listingId, quotationId } = useParams();
  const navigate = useNavigate();
  const { listings, quotations, schedulePickup } = useMarketplace();

  const listing = useMemo(
    () => listings.find((l) => l.id === listingId) ?? listings[0],
    [listingId, listings]
  );
  const quote = useMemo(
    () =>
      quotations.find((q) => q.id === quotationId) ??
      quotations.find((q) => q.listingId === listing.id) ??
      quotations[0],
    [listing.id, quotationId, quotations]
  );

  const upcomingDates = useMemo(() => {
    const arr: string[] = [];
    for (let i = 1; i <= 5; i++) {
      arr.push(new Date(Date.now() + i * 86400000).toISOString().split('T')[0]);
    }
    return arr;
  }, []);

  const [selectedDate, setSelectedDate] = useState(quote.pickupDate || upcomingDates[0]);
  const [selectedSlot, setSelectedSlot] = useState(quote.pickupTimeSlot || TIME_SLOTS[0]);
  const [address, setAddress] = useState(`${listing.pickupAddress}, ${listing.area}, ${listing.city}`);
  const [contactPhone, setContactPhone] = useState(listing.contactPhone);
  const [confirmedPickup, setConfirmedPickup] = useState<Pickup | null>(null);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const created = schedulePickup({
      listingId: listing.id,
      quotationId: quote.id,
      scheduledDate: selectedDate,
      timeSlot: selectedSlot,
      address,
      contactPhone,
    });
    if (created) setConfirmedPickup(created);
  };

  if (confirmedPickup) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <Surface className="p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#111827]">
              Pickup booking confirmed
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Demo booking <strong className="font-mono">{confirmedPickup.id.toUpperCase()}</strong> is scheduled with{' '}
              <strong>{confirmedPickup.sourcerName}</strong>.
            </p>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-5 text-sm text-left space-y-2.5">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Scheduled slot</span>
              <span className="font-medium text-[#111827] tabular-nums">
                {formatDateShort(confirmedPickup.scheduledDate)} · {confirmedPickup.timeSlot}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Agreed quote</span>
              <span className="font-bold text-[#059669] tabular-nums">
                {formatINR(confirmedPickup.agreedPrice)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Handover OTP (demo)</span>
              <span className="font-mono font-semibold text-[#111827]">
                {confirmedPickup.otpCode}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button onClick={() => navigate(`/track/${confirmedPickup.id}`)}>
              Track this pickup
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Go to dashboard
            </Button>
          </div>
        </Surface>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to={`/quotations/${listing.id}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#111827]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to quotations
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
          Schedule doorstep pickup
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Pick a convenient date and time window for {quote.sourcerName}.
        </p>
      </div>

      <form onSubmit={handleConfirm} className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <Surface className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#059669]" />
              Select date
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {upcomingDates.map((d) => {
                const dateObj = new Date(d);
                const active = d === selectedDate;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={cn(
                      'p-3 rounded-xl border text-center transition-colors cursor-pointer',
                      active
                        ? 'bg-[#064E3B] border-[#064E3B] text-white'
                        : 'bg-white border-slate-200 hover:border-emerald-300 text-[#111827]'
                    )}
                  >
                    <span className="text-xs block opacity-80">
                      {dateObj.toLocaleDateString('en-IN', { weekday: 'short' })}
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                      {dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </button>
                );
              })}
            </div>
          </Surface>

          <Surface className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#111827] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#059669]" />
              Select time slot
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    'px-4 py-3 rounded-xl border text-sm font-medium text-left transition-colors tabular-nums cursor-pointer',
                    slot === selectedSlot
                      ? 'bg-emerald-50 border-[#059669] text-[#064E3B]'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-[#111827]'
                  )}
                >
                  {slot}
                </button>
              ))}
            </div>
          </Surface>

          <Surface className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#111827]">
              Pickup address & contact
            </h2>
            <Field label="Address">
              <Textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </Field>
            <Field label="Contact phone">
              <Input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
              />
            </Field>
          </Surface>
        </div>

        <aside className="lg:col-span-5">
          <Surface className="p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-semibold text-[#111827]">Order summary</h2>
            <div className="divide-y divide-slate-100 text-sm">
              <div className="pb-3 space-y-1">
                <p className="font-semibold text-[#111827]">{listing.title}</p>
                <p className="text-xs text-slate-500">
                  {CATEGORY_MAP[listing.categoryId]?.name} · {listing.condition} ·{' '}
                  {formatWeight(listing.estimatedWeightKg)}
                </p>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Selected collector</span>
                <span className="font-medium text-[#111827] text-right">{quote.sourcerName}</span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Pickup fee</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Estimated payout</span>
                <span className="text-xl font-extrabold font-display text-[#111827] tabular-nums">
                  {formatINR(quote.offeredPrice)}
                </span>
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full">
              Confirm pickup booking
            </Button>
            <p className="text-xs text-slate-500 text-center">
              Payment is simulated upon doorstep verification.
            </p>
          </Surface>
        </aside>
      </form>
    </div>
  );
};
