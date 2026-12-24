import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { BRAND, IMAGES } from '../../config/brand';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import {
  CUSTOMER_TESTIMONIALS,
  ENVIRONMENTAL_IMPACT_DEMO,
} from '../../data/analytics';
import { useMarketplace } from '../../context/MarketplaceContext';
import { IndianCity } from '../../types';
import { formatINR, formatWeight } from '../../utils/format';
import { Button, PartnerAvatar, SafeImage, StatusText } from '../../components/common/UI';

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'List your electronics',
    desc: 'Pick a category, add quick condition details, upload a photo, and optionally run our simulated AI value estimator.',
  },
  {
    num: '02',
    title: 'Compare local quotes',
    desc: 'Receive itemized offers from verified neighborhood collectors with upfront pricing, ratings, and pickup slots.',
  },
  {
    num: '03',
    title: 'Schedule doorstep pickup',
    desc: 'Choose a convenient date and two-hour window. Our partner arrives with a digital scale for transparent inspection.',
  },
  {
    num: '04',
    title: 'Get paid responsibly',
    desc: 'Confirm the final amount on-site and track your material into authorized refurbishment or recovery channels.',
  },
];

export const CustomerHomePage: React.FC = () => {
  const { city, setCity, sourcers, listings, config } = useMarketplace();
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const visibleCategories = useMemo(
    () => CATEGORIES.filter((c) => !config.disabledCategories.includes(c.id)),
    [config.disabledCategories]
  );

  const cityCollectors = useMemo(() => {
    const exact = sourcers.filter(
      (s) => s.city === city && s.verificationStatus === 'verified'
    );
    return exact.length >= 2
      ? exact.slice(0, 4)
      : sourcers.filter((s) => s.verificationStatus === 'verified').slice(0, 4);
  }, [city, sourcers]);

  const recentListings = useMemo(() => {
    const filtered = heroQuery.trim()
      ? listings.filter(
          (l) =>
            l.title.toLowerCase().includes(heroQuery.toLowerCase()) ||
            l.brand.toLowerCase().includes(heroQuery.toLowerCase()) ||
            CATEGORY_MAP[l.categoryId].name.toLowerCase().includes(heroQuery.toLowerCase())
        )
      : listings;
    return filtered.slice(0, 6);
  }, [heroQuery, listings]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroQuery.trim()) {
      navigate(`/collectors?q=${encodeURIComponent(heroQuery.trim())}`);
    } else {
      navigate('/collectors');
    }
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#064E3B]">
                <span>Verified local e-waste pickup</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{BRAND.cities.length} Indian cities</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.08]">
                {BRAND.tagline}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {BRAND.subtext}
              </p>

              {/* Location + Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#F8FAFC] p-2 rounded-2xl border border-slate-200"
              >
                <div className="flex items-center gap-2 px-3 py-2 sm:border-r border-slate-200 shrink-0">
                  <MapPin className="w-4 h-4 text-[#059669] shrink-0" />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as IndianCity)}
                    aria-label="Select city"
                    className="bg-transparent text-sm font-medium text-[#111827] focus:outline-none cursor-pointer pr-2"
                  >
                    {BRAND.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 flex items-center gap-2 px-3 py-1.5 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search laptops, phones, collectors..."
                    className="w-full bg-transparent text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <Button type="submit" size="md">
                  Search
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" onClick={() => navigate('/sell')}>
                  Sell Your E-Waste
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/collectors')}
                >
                  Explore Collectors
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-3xl overflow-hidden bg-slate-100 min-h-[280px] sm:min-h-[360px] lg:min-h-[420px]"
            >
              <SafeImage
                src={IMAGES.hero}
                alt="Sorted laptops, smartphones, and electronics at a modern collection workspace"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-emerald-200 font-medium">
                    Active in {city}
                  </p>
                  <p className="text-lg font-semibold leading-snug mt-0.5">
                    Transparent weighing & doorstep quotes
                  </p>
                </div>
                <span className="text-xs text-white/85 tabular-nums">
                  Same-day slots available
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Browse e-waste categories
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1.5">
              Select a category to list items or check active local collectors.
            </p>
          </div>
          <Link
            to="/sell"
            className="text-sm font-medium text-[#059669] hover:text-[#064E3B] inline-flex items-center gap-1 whitespace-nowrap"
          >
            Start a listing
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {visibleCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate(`/sell?category=${cat.id}`)}
              className="group text-left bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:border-emerald-300 hover:shadow-md transition-all duration-200 flex flex-col cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#111827] leading-snug">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {cat.shortDesc}
                  </p>
                </div>
                <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between gap-2 tabular-nums">
                  <span>{cat.collectorCount} collectors</span>
                  <span className="font-medium text-[#059669]">
                    ~₹{cat.avgRatePerKg}/kg
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200/80 rounded-3xl p-7 sm:p-10 lg:p-12">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              How Reloop works
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-2">
              A clear, predictable workflow from drawer clutter to verified recovery.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.num} className="space-y-2.5 border-t border-slate-200 pt-5">
                <span className="font-mono text-xs font-medium text-[#059669] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-base font-semibold text-[#111827]">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby Verified Collectors */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Verified collectors near {city}
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1.5">
              Compare turnaround speed, accepted electronics, and community ratings.
            </p>
          </div>
          <Link
            to="/collectors"
            className="text-sm font-medium text-[#059669] hover:text-[#064E3B] inline-flex items-center gap-1 whitespace-nowrap"
          >
            View all collectors
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {cityCollectors.map((partner) => (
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
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-semibold text-[#111827] truncate">
                      {partner.businessName}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#111827] font-medium">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {partner.rating.toFixed(1)}
                    </span>
                    <span>({partner.reviewCount} reviews)</span>
                    <span aria-hidden="true">·</span>
                    <span>{partner.distanceKm} km away</span>
                    <span aria-hidden="true">·</span>
                    <span>{partner.area}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2.5 line-clamp-2">
                    {partner.bio}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-slate-500 truncate">{partner.availability}</p>
                  <p className="font-semibold text-[#111827] tabular-nums">
                    {partner.indicativePricing}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/collectors?partner=${partner.id}`)}
                >
                  View profile
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Listed Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
              Recently listed electronics
            </h2>
            <p className="text-sm sm:text-base text-slate-500 mt-1.5">
              Live demo feed of household and office e-waste currently receiving quotes.
            </p>
          </div>
          <Link
            to="/quotations/lst-101"
            className="text-sm font-medium text-[#059669] hover:text-[#064E3B] inline-flex items-center gap-1 whitespace-nowrap"
          >
            Compare sample quotes
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recentListings.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/quotations/${item.id}`)}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:border-emerald-300 transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <SafeImage
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{CATEGORY_MAP[item.categoryId]?.name} · {item.city}</span>
                    <StatusText status={item.status} />
                  </div>
                  <h3 className="text-base font-semibold text-[#111827] leading-snug line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {item.condition} · Qty {item.quantity} · {formatWeight(item.estimatedWeightKg)}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-xs text-slate-500 block">Expected value</span>
                    <span className="text-base font-bold text-[#111827] tabular-nums">
                      {formatINR(item.expectedPrice)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#059669]">
                    Compare offers →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Environmental Impact (Clearly Labeled Demo Data) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#064E3B] text-white rounded-3xl p-8 sm:p-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-emerald-200">
                Simulated environmental impact · Demo metrics
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1.5">
                Responsible recovery at city scale
              </h2>
            </div>
            <span className="text-xs text-emerald-100/80">
              Illustrative figures across 5 pilot cities
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-6 border-t border-emerald-800/80">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display tabular-nums">
                {ENVIRONMENTAL_IMPACT_DEMO.totalTonnesCollected} t
              </p>
              <p className="text-sm text-emerald-100/85 mt-1">E-waste collected</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display tabular-nums">
                {ENVIRONMENTAL_IMPACT_DEMO.co2AvoidedTonnes} t
              </p>
              <p className="text-sm text-emerald-100/85 mt-1">Estimated CO₂e avoided</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display tabular-nums">
                {ENVIRONMENTAL_IMPACT_DEMO.devicesRefurbished.toLocaleString('en-IN')}
              </p>
              <p className="text-sm text-emerald-100/85 mt-1">Devices routed to reuse</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-display tabular-nums">
                {ENVIRONMENTAL_IMPACT_DEMO.landfillDivertedPct}%
              </p>
              <p className="text-sm text-emerald-100/85 mt-1">Diverted from landfill</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Trusted by households & IT teams
          </h2>
          <p className="text-sm text-slate-500 mt-1.5">
            Sample feedback stories from across our demonstration cities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CUSTOMER_TESTIMONIALS.map((t) => (
            <article
              key={t.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between gap-6"
            >
              <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
              <div className="pt-4 border-t border-slate-100 space-y-1">
                <p className="text-sm font-semibold text-[#111827]">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {t.role} · {t.city}
                </p>
                <p className="text-xs font-medium text-[#059669] tabular-nums pt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.metric}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
