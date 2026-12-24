import React, { useMemo, useState } from 'react';
import { Inbox, MapPin } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import { Listing } from '../../types';
import { formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  SafeImage,
  Select,
  StatusText,
  Textarea,
} from '../../components/common/UI';

export const IncomingRequestsPage: React.FC = () => {
  const {
    listings,
    activeSourcerId,
    rejectedRequestIds,
    submitQuotation,
    rejectIncomingRequest,
  } = useMarketplace();

  const [detailItem, setDetailItem] = useState<Listing | null>(null);
  const [quoteItem, setQuoteItem] = useState<Listing | null>(null);
  const [offeredPrice, setOfferedPrice] = useState(0);
  const [pickupDate, setPickupDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [timeSlot, setTimeSlot] = useState('10:00 AM – 12:00 PM');
  const [notes, setNotes] = useState('Includes doorstep digital weighing and instant demo settlement.');

  const queue = useMemo(
    () =>
      listings.filter(
        (l) =>
          (l.status === 'open' || l.status === 'quoted') &&
          !rejectedRequestIds.includes(l.id)
      ),
    [listings, rejectedRequestIds]
  );

  const openQuoteModal = (item: Listing) => {
    setQuoteItem(item);
    setOfferedPrice(Math.round((item.expectedPrice * 1.04) / 50) * 50);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteItem) return;
    submitQuotation({
      listingId: quoteItem.id,
      sourcerId: activeSourcerId,
      offeredPrice,
      pickupDate,
      pickupTimeSlot: timeSlot,
      notes,
    });
    setQuoteItem(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Incoming pickup requests
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Review nearby customer listings and send transparent quotations.
        </p>
      </div>

      {queue.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-5 h-5" />}
          title="Queue is clear"
          description="All incoming requests have been quoted or declined in this demo session."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {queue.map((item, idx) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col sm:flex-row gap-5"
            >
              <div className="w-full sm:w-40 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <SafeImage
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {CATEGORY_MAP[item.categoryId]?.name} · {item.condition}
                    </span>
                    <StatusText status={item.status} />
                  </div>
                  <h3 className="text-base font-semibold text-[#111827] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 tabular-nums">
                    Qty {item.quantity} · {formatWeight(item.estimatedWeightKg)} · Expected{' '}
                    <strong className="text-[#111827]">{formatINR(item.expectedPrice)}</strong>
                  </p>
                  <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                    {item.area}, {item.city} · {(2.1 + idx * 0.9).toFixed(1)} km away
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                  <Button size="sm" onClick={() => openQuoteModal(item)}>
                    Submit quotation
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDetailItem(item)}>
                    View details
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => rejectIncomingRequest(item.id)}
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title ?? ''}
        description={detailItem ? `${detailItem.customerName} · ${detailItem.city}` : ''}
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
              <SafeImage src={detailItem.images[0]} alt={detailItem.title} className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 py-3">
              <div><span className="text-slate-500 block">Brand / Model</span><span className="font-medium text-[#111827]">{detailItem.brand} {detailItem.model}</span></div>
              <div><span className="text-slate-500 block">Condition</span><span className="font-medium text-[#111827]">{detailItem.condition}</span></div>
              <div><span className="text-slate-500 block">Quantity / Weight</span><span className="font-medium text-[#111827] tabular-nums">{detailItem.quantity} · {formatWeight(detailItem.estimatedWeightKg)}</span></div>
              <div><span className="text-slate-500 block">Expected Price</span><span className="font-semibold text-[#059669] tabular-nums">{formatINR(detailItem.expectedPrice)}</span></div>
            </div>
            <p className="text-slate-600">{detailItem.notes || 'No extra notes provided.'}</p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDetailItem(null)}>Close</Button>
              <Button onClick={() => { const it = detailItem; setDetailItem(null); openQuoteModal(it); }}>
                Submit quotation
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Quotation Modal */}
      <Modal
        open={Boolean(quoteItem)}
        onClose={() => setQuoteItem(null)}
        title="Submit quotation"
        description={quoteItem ? `${quoteItem.title} · Expected ${formatINR(quoteItem.expectedPrice)}` : ''}
      >
        <form onSubmit={handleQuoteSubmit} className="space-y-4">
          <Field label="Offered price (₹)">
            <Input
              type="number"
              min={100}
              step={50}
              value={offeredPrice}
              onChange={(e) => setOfferedPrice(Number(e.target.value))}
              required
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Pickup date">
              <Input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                required
              />
            </Field>
            <Field label="Available time slot">
              <Select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                <option>9:00 AM – 11:00 AM</option>
                <option>10:00 AM – 12:00 PM</option>
                <option>2:00 PM – 4:00 PM</option>
                <option>4:00 PM – 6:00 PM</option>
              </Select>
            </Field>
          </div>
          <Field label="Additional notes">
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain weighing process, inclusions, or arrival estimate..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setQuoteItem(null)}>Cancel</Button>
            <Button type="submit">Send offer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
