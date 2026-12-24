import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CategoryId, IndianCity, Sourcer } from '../../types';
import {
  Button,
  EmptyState,
  Input,
  Modal,
  PartnerAvatar,
  Select,
  StatusText,
} from '../../components/common/UI';
import { SimulatedMap } from '../../components/common/SimulatedMap';

export const CollectorsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { city, setCity, sourcers, savedSourcerIds, toggleSavedSourcer } = useMarketplace();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [maxDistance, setMaxDistance] = useState<number>(15);
  const [showMap, setShowMap] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Sourcer | null>(() => {
    const id = searchParams.get('partner');
    return id ? sourcers.find((s) => s.id === id) ?? null : null;
  });

  const filtered = useMemo(() => {
    return sourcers.filter((s) => {
      if (cityFilter !== 'all' && s.city !== cityFilter) return false;
      if (categoryFilter !== 'all' && !s.categories.includes(categoryFilter)) return false;
      if (s.distanceKm > maxDistance) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          s.businessName.toLowerCase().includes(q) ||
          s.area.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.ownerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categoryFilter, cityFilter, maxDistance, query, sourcers]);

  const mapMarkers = filtered.slice(0, 6).map((s, i) => ({
    label: `${s.businessName.split(' ')[0]} · ${s.distanceKm} km`,
    x: 18 + ((i * 23) % 66),
    y: 22 + ((i * 31) % 56),
    active: i === 0,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Nearby e-waste collectors
          </h1>
          <p className="text-sm sm:text-base text-slate-500 mt-1.5">
            Filter trusted collection partners by city, electronics category, and distance.
          </p>
        </div>
        <Button variant="outline" onClick={() => setShowMap((v) => !v)}>
          <MapPin className="w-4 h-4" />
          {showMap ? 'Hide map view' : 'Show map view'}
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search partner or area..."
            className="pl-9"
          />
        </div>
        <Select
          value={cityFilter}
          onChange={(e) => {
            setCityFilter(e.target.value);
            if (e.target.value !== 'all') setCity(e.target.value as IndianCity);
          }}
        >
          <option value="all">All cities ({BRAND.cities.length})</option>
          {BRAND.cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          value={String(maxDistance)}
          onChange={(e) => setMaxDistance(Number(e.target.value))}
        >
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="15">Within 15 km</option>
          <option value="30">Within 30 km</option>
        </Select>
      </div>

      {showMap && (
        <SimulatedMap
          city={cityFilter === 'all' ? city : (cityFilter as IndianCity)}
          markers={mapMarkers}
          heightClass="h-72"
        />
      )}

      <div className="text-xs text-slate-500 tabular-nums">
        Showing {filtered.length} of {sourcers.length} partners
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title="No collectors match these filters"
          description="Try increasing the distance radius or switching back to all cities."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery('');
                setCityFilter('all');
                setCategoryFilter('all');
                setMaxDistance(15);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((partner) => {
            const isSaved = savedSourcerIds.includes(partner.id);
            return (
              <div
                key={partner.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-emerald-200 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <PartnerAvatar
                    name={partner.businessName}
                    src={partner.avatarUrl}
                    tone={partner.avatarTone}
                    size="lg"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#111827] truncate">
                          {partner.businessName}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap mt-0.5 tabular-nums">
                          <span className="inline-flex items-center gap-1 font-medium text-[#111827]">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {partner.rating.toFixed(1)}
                          </span>
                          <span>({partner.reviewCount})</span>
                          <span>·</span>
                          <span>{partner.distanceKm} km</span>
                          <span>·</span>
                          <span>{partner.city}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSavedSourcer(partner.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-[#059669] hover:bg-emerald-50 transition-colors cursor-pointer"
                        aria-label={isSaved ? 'Unsave collector' : 'Save collector'}
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isSaved ? 'fill-[#059669] text-[#059669]' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      {partner.verificationStatus === 'verified' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified partner (demo)
                        </span>
                      ) : (
                        <StatusText status={partner.verificationStatus} label="Verification pending" />
                      )}
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Replies in ~{partner.responseTimeMins}m
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 pt-1">
                      Accepts:{' '}
                      {partner.categories
                        .slice(0, 4)
                        .map((id) => CATEGORY_MAP[id]?.name)
                        .join(' · ')}
                      {partner.categories.length > 4 ? ` +${partner.categories.length - 4}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <div className="space-y-0.5 text-xs">
                    <p className="text-slate-500">{partner.availability}</p>
                    <p className="font-semibold text-[#111827] tabular-nums">
                      {partner.indicativePricing}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPartner(partner)}
                    >
                      View profile
                    </Button>
                    <Button size="sm" onClick={() => navigate('/sell')}>
                      Request quote
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Collector Profile Modal */}
      <Modal
        open={Boolean(selectedPartner)}
        onClose={() => setSelectedPartner(null)}
        title={selectedPartner?.businessName ?? ''}
        description={
          selectedPartner
            ? `${selectedPartner.ownerName} · ${selectedPartner.area}, ${selectedPartner.city}`
            : ''
        }
        maxWidth="xl"
      >
        {selectedPartner && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <PartnerAvatar
                name={selectedPartner.businessName}
                src={selectedPartner.avatarUrl}
                tone={selectedPartner.avatarTone}
                size="lg"
              />
              <div className="space-y-1 text-sm">
                <p className="text-slate-700">{selectedPartner.bio}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {selectedPartner.completedPickups} completed pickups · Service radius {selectedPartner.serviceRadiusKm} km
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-sm border-y border-slate-100 py-4">
              <div>
                <span className="text-xs text-slate-500 block">Address</span>
                <span className="text-[#111827]">{selectedPartner.address}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Phone</span>
                <span className="text-[#111827] tabular-nums">{selectedPartner.phone}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Availability</span>
                <span className="text-[#111827]">{selectedPartner.availability}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Indicative pricing</span>
                <span className="font-semibold text-[#059669] tabular-nums">
                  {selectedPartner.indicativePricing}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#111827] mb-2">
                Categories accepted
              </h4>
              <p className="text-sm text-slate-600">
                {selectedPartner.categories.map((c) => CATEGORY_MAP[c]?.name).join(' · ')}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setSelectedPartner(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  setSelectedPartner(null);
                  navigate('/sell');
                }}
              >
                Sell to this partner
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
