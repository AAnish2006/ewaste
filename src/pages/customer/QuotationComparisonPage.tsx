import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  EmptyState,
  PartnerAvatar,
  SafeImage,
  StatusText,
  Surface,
} from '../../components/common/UI';

export const QuotationComparisonPage: React.FC = () => {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const { listings, quotations, sourcers, acceptQuotation } = useMarketplace();

  const listing = useMemo(
    () => listings.find((l) => l.id === listingId) ?? listings[0],
    [listingId, listings]
  );

  const listingQuotes = useMemo(() => {
    const raw = quotations.filter((q) => q.listingId === listing.id);
    return [...raw].sort((a, b) => b.offeredPrice - a.offeredPrice);
  }, [listing.id, quotations]);

  const highestOffer = listingQuotes[0]?.offeredPrice ?? 0;

  const handleAccept = (quotationId: string) => {
    const accepted = acceptQuotation(quotationId);
    if (accepted) {
      navigate(`/schedule/${listing.id}/${accepted.id}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#111827]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to listings
      </Link>

      {/* Listing Summary */}
      <Surface className="p-6 flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-full sm:w-44 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 shrink-0">
          <SafeImage
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{CATEGORY_MAP[listing.categoryId]?.name}</span>
            <span>·</span>
            <span>{listing.city}</span>
            <span>·</span>
            <StatusText status={listing.status} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827]">
            {listing.title}
          </h1>
          <p className="text-sm text-slate-600">
            {listing.condition} · Age {listing.ageYears} yrs · Qty {listing.quantity} ·{' '}
            {formatWeight(listing.estimatedWeightKg)} · Expected{' '}
            <strong className="text-[#111827] tabular-nums">
              {formatINR(listing.expectedPrice)}
            </strong>
          </p>
          {listing.aiAnalysis && (
            <p className="text-xs text-[#064E3B] pt-1">
              Simulated AI guide: {formatINR(listing.aiAnalysis.estimatedMin)} –{' '}
              {formatINR(listing.aiAnalysis.estimatedMax)} · {listing.aiAnalysis.reusabilityScoreLabel}
            </p>
          )}
        </div>
      </Surface>

      {/* Quotation Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">
            Compare quotations ({listingQuotes.length})
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Sorted highest offer first. All prices are simulated demo quotes in Indian Rupees.
          </p>
        </div>
      </div>

      {listingQuotes.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-5 h-5" />}
          title="Awaiting collector offers"
          description="Switch to the Collector portal in the top bar to submit a simulated quote for this listing."
          action={<Button onClick={() => navigate('/collectors')}>Browse collectors</Button>}
        />
      ) : (
        <div className="space-y-4">
          {listingQuotes.map((quote) => {
            const partner = sourcers.find((s) => s.id === quote.sourcerId);
            const isBest = quote.offeredPrice === highestOffer && listingQuotes.length > 1;
            const isAccepted = quote.status === 'accepted';

            return (
              <div
                key={quote.id}
                className={`bg-white rounded-2xl border p-6 transition-colors ${
                  isAccepted
                    ? 'border-[#059669] ring-1 ring-[#059669]'
                    : isBest
                      ? 'border-emerald-300'
                      : 'border-slate-200/80'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <PartnerAvatar
                      name={quote.sourcerName}
                      src={partner?.avatarUrl}
                      tone={partner?.avatarTone}
                      size="lg"
                    />
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-semibold text-[#111827]">
                          {quote.sourcerName}
                        </h3>
                        {quote.isVerified && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Verified
                          </span>
                        )}
                        {isBest && !isAccepted && (
                          <span className="text-xs font-medium text-[#064E3B]">
                            · Highest offer
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap tabular-nums">
                        <span className="inline-flex items-center gap-1 text-[#111827] font-medium">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {quote.sourcerRating.toFixed(1)}
                        </span>
                        <span>·</span>
                        <span>{quote.distanceKm} km away</span>
                        <span>·</span>
                        <span>{formatDateShort(quote.pickupDate)}</span>
                        <span>·</span>
                        <span>{quote.pickupTimeSlot}</span>
                      </div>

                      <p className="text-sm text-slate-600 pt-1">{quote.notes}</p>
                    </div>
                  </div>

                  <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                    <div className="md:text-right">
                      <span className="text-xs text-slate-500 block">
                        {quote.estimatedArrivalText}
                      </span>
                      <span className="text-2xl font-extrabold font-display text-[#111827] tabular-nums">
                        {formatINR(quote.offeredPrice)}
                      </span>
                    </div>

                    {isAccepted ? (
                      <Button
                        variant="secondary"
                        onClick={() => navigate(`/schedule/${listing.id}/${quote.id}`)}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Schedule pickup
                      </Button>
                    ) : quote.status === 'rejected' ? (
                      <span className="text-xs text-slate-400 font-medium">
                        Not selected
                      </span>
                    ) : (
                      <Button onClick={() => handleAccept(quote.id)}>
                        Accept Offer
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
