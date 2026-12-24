import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  ScanSearch,
  Trash2,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import { BRAND } from '../../config/brand';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  AIAnalysisResult,
  CategoryId,
  IndianCity,
  ItemCondition,
} from '../../types';
import { formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  Field,
  Input,
  SafeImage,
  Select,
  Surface,
  Textarea,
} from '../../components/common/UI';
import { cn } from '../../utils/cn';

const STEPS = [
  'Category',
  'Details',
  'Photos & AI Demo',
  'Pickup Address',
  'Review',
];

const CONDITIONS: ItemCondition[] = [
  'Working',
  'Minor Issues',
  'Non-Working',
  'Scrap / Parts',
];

export const CreateListingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { city, customers, activeCustomerId, createListing, notify } = useMarketplace();
  const activeCustomer = customers.find((c) => c.id === activeCustomerId) ?? customers[0];

  const initialCat = (searchParams.get('category') as CategoryId) || 'laptops';
  const [step, setStep] = useState(0);
  const [categoryId, setCategoryId] = useState<CategoryId>(
    CATEGORY_MAP[initialCat] ? initialCat : 'laptops'
  );
  const [brand, setBrand] = useState('Dell');
  const [model, setModel] = useState('Inspiron 14 5410');
  const [condition, setCondition] = useState<ItemCondition>('Minor Issues');
  const [ageYears, setAgeYears] = useState(3);
  const [quantity, setQuantity] = useState(1);
  const [estimatedWeightKg, setEstimatedWeightKg] = useState(2.2);
  const [expectedPrice, setExpectedPrice] = useState(9500);
  const [notes, setNotes] = useState('');
  const [images, setImages] = useState<string[]>([CATEGORY_MAP[initialCat]?.image ?? CATEGORIES[0].image]);
  const [pickupCity, setPickupCity] = useState<IndianCity>(city);
  const [area, setArea] = useState(activeCustomer.area);
  const [pickupAddress, setPickupAddress] = useState(activeCustomer.address);
  const [contactPhone, setContactPhone] = useState(activeCustomer.phone);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Simulated AI Identification state
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = useMemo(() => CATEGORY_MAP[categoryId], [categoryId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [reader.result as string, ...prev].slice(0, 4));
          setAiResult(null);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const runSimulatedAI = () => {
    setAnalyzing(true);
    setAiResult(null);
    window.setTimeout(() => {
      const cat = CATEGORY_MAP[categoryId];
      const base = Math.max(cat.avgRatePerKg * estimatedWeightKg * quantity, 650);
      const condFactor =
        condition === 'Working'
          ? 2.4
          : condition === 'Minor Issues'
            ? 1.6
            : condition === 'Non-Working'
              ? 1.0
              : 0.75;
      const minEst = Math.round((base * condFactor * 0.85) / 50) * 50;
      const maxEst = Math.round((base * condFactor * 1.18) / 50) * 50;

      const result: AIAnalysisResult = {
        categoryId: cat.id,
        categoryName: cat.name,
        brandModel: `${brand || 'Generic'} ${model || cat.name}`.trim(),
        condition,
        reusabilityScoreLabel:
          condition === 'Working'
            ? 'High — Ideal for Refurbishment'
            : condition === 'Minor Issues'
              ? 'Moderate — Repair & Resale Viable'
              : 'Component & Material Recovery',
        reusabilitySummary:
          condition === 'Working' || condition === 'Minor Issues'
            ? `Estimated ${cat.recyclablePercent}% recoverable value through local refurbishers before dismantling.`
            : `High secondary metal and PCB yield; route directly to verified urban mining collectors.`,
        estimatedMin: minEst,
        estimatedMax: maxEst,
        materialHighlights:
          cat.id === 'circuit-boards' || cat.id === 'networking'
            ? ['Copper traces', 'Gold-plated edge pins', 'Aluminum heat sinks']
            : cat.id === 'smartphones' || cat.id === 'laptops'
              ? ['Aluminum chassis', 'Logic board', 'Rechargeable Li-ion cell']
              : ['Recyclable steel housing', 'Internal wiring harness', 'Display/control PCB'],
        confidenceLabel: 'Simulated confidence · Demo output',
        analyzedAt: new Date().toISOString(),
      };
      setAiResult(result);
      setExpectedPrice(Math.round((minEst + maxEst) / 2 / 50) * 50);
      setAnalyzing(false);
      notify('Simulated AI analysis complete', 'Estimated price range populated from demo model.', 'info');
    }, 1050);
  };

  const validateStep = (idx: number) => {
    const nextErr: Record<string, string> = {};
    if (idx === 1) {
      if (!brand.trim()) nextErr.brand = 'Please enter a brand name.';
      if (!model.trim()) nextErr.model = 'Please enter a model or description.';
      if (quantity < 1) nextErr.quantity = 'Quantity must be at least 1.';
      if (estimatedWeightKg <= 0) nextErr.weight = 'Enter an approximate weight in kg.';
      if (expectedPrice < 100) nextErr.price = 'Enter an expected price (min ₹100).';
    }
    if (idx === 3) {
      if (!area.trim()) nextErr.area = 'Enter your locality or neighborhood.';
      if (!pickupAddress.trim()) nextErr.address = 'Enter a doorstep pickup address.';
      if (!/^\+?[\d\s-]{10,16}$/.test(contactPhone.trim())) {
        nextErr.phone = 'Enter a valid Indian phone number.';
      }
    }
    setErrors(nextErr);
    return Object.keys(nextErr).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleSubmit = () => {
    if (!validateStep(3)) {
      setStep(3);
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const created = createListing({
        customerId: activeCustomer.id,
        customerName: activeCustomer.name,
        title: `${brand} ${model}`.trim(),
        categoryId,
        brand,
        model,
        condition,
        ageYears,
        quantity,
        estimatedWeightKg,
        expectedPrice,
        city: pickupCity,
        area,
        pickupAddress,
        contactPhone,
        images: images.length > 0 ? images : [selectedCategory.image],
        notes,
        aiAnalysis: aiResult ?? undefined,
      });
      setSubmitting(false);
      navigate(`/quotations/${created.id}`);
    }, 650);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
          Sell your e-waste
        </h1>
        <p className="text-sm sm:text-base text-slate-500 mt-1.5">
          Complete a quick listing to receive 3 instant simulated quotations from local collectors.
        </p>
      </div>

      {/* Stepper */}
      <div className="overflow-x-auto scrollbar-none pb-1">
        <div className="flex items-center gap-2 min-w-max">
          {STEPS.map((label, idx) => {
            const done = idx < step;
            const active = idx === step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => idx <= step && setStep(idx)}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  active
                    ? 'bg-[#064E3B] text-white'
                    : done
                      ? 'bg-emerald-50 text-[#064E3B]'
                      : 'bg-white border border-slate-200 text-slate-500'
                )}
              >
                <span className="font-mono tabular-nums">
                  {done ? <Check className="w-3.5 h-3.5" /> : `0${idx + 1}`}
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <Surface className="p-6 sm:p-8 space-y-6">
        {/* Step 0: Category */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                1. Select electronics category
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Pick the closest category so we match you with specialized collectors.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CATEGORIES.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategoryId(cat.id);
                      setImages([cat.image]);
                      setAiResult(null);
                    }}
                    className={cn(
                      'p-3 rounded-xl border text-left transition-all cursor-pointer space-y-2',
                      selected
                        ? 'border-[#059669] bg-emerald-50/70 ring-1 ring-[#059669]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-slate-100">
                      <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-xs font-semibold text-[#111827] leading-tight">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      ~₹{cat.avgRatePerKg}/kg
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 1: Details */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                2. Product details ({selectedCategory.name})
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Accurate weight and condition help collectors send firmer quotes.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Brand" error={errors.brand}>
                <Input
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g., Dell, Apple, Samsung"
                />
              </Field>
              <Field label="Model / Item name" error={errors.model}>
                <Input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g., Latitude 5420, 43-inch LED TV"
                />
              </Field>
              <Field label="Condition">
                <Select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as ItemCondition)}
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Approximate age (years)">
                <Input
                  type="number"
                  min={0}
                  max={25}
                  value={ageYears}
                  onChange={(e) => setAgeYears(Number(e.target.value))}
                />
              </Field>
              <Field label="Quantity" error={errors.quantity}>
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </Field>
              <Field label="Estimated total weight (kg)" error={errors.weight}>
                <Input
                  type="number"
                  step="0.1"
                  min={0.1}
                  value={estimatedWeightKg}
                  onChange={(e) => setEstimatedWeightKg(Number(e.target.value))}
                />
              </Field>
              <Field
                label="Expected price (₹)"
                error={errors.price}
                hint={`Category guide rate: ~₹${selectedCategory.avgRatePerKg}/kg`}
              >
                <Input
                  type="number"
                  min={100}
                  step={50}
                  value={expectedPrice}
                  onChange={(e) => setExpectedPrice(Number(e.target.value))}
                />
              </Field>
            </div>
            <Field label="Additional notes (optional)">
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention chargers, original box, cracked screen, or battery health..."
              />
            </Field>
          </div>
        )}

        {/* Step 2: Upload & AI Identification Simulation */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                3. Upload photos & simulated AI identification
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Preview your photos locally in the browser and try our simulated AI estimate demo.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((src, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group"
                >
                  <SafeImage src={src} alt={`Uploaded preview ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/75 text-white opacity-90 hover:opacity-100 cursor-pointer"
                    aria-label="Remove image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[4/3] rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-emerald-50/40 hover:border-emerald-400 transition-colors flex flex-col items-center justify-center gap-1.5 text-slate-600 cursor-pointer"
              >
                <ImagePlus className="w-5 h-5" />
                <span className="text-xs font-medium">Add Photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="border-t border-slate-100 pt-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#111827]">
                    Identify Product (Simulated AI Analysis)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Demo only — no external AI API is called. Uses local category rules to estimate value.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={runSimulatedAI}
                  disabled={analyzing || images.length === 0}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <ScanSearch className="w-4 h-4" />
                      Identify Product
                    </>
                  )}
                </Button>
              </div>

              {aiResult && (
                <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#064E3B]">
                      Simulated AI analysis output (demo data)
                    </span>
                    <span className="text-emerald-800/80">{aiResult.confidenceLabel}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-xs text-slate-500 block">Category</span>
                      <span className="font-semibold text-[#111827]">{aiResult.categoryName}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Detected brand/model</span>
                      <span className="font-semibold text-[#111827]">{aiResult.brandModel}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Condition</span>
                      <span className="font-semibold text-[#111827]">{aiResult.condition}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">Estimated range</span>
                      <span className="font-bold text-[#059669] tabular-nums">
                        {formatINR(aiResult.estimatedMin)} – {formatINR(aiResult.estimatedMax)}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 pt-3 border-t border-emerald-200/60 space-y-1">
                    <p>
                      <strong className="text-[#064E3B]">Reusability assessment:</strong>{' '}
                      {aiResult.reusabilityScoreLabel} — {aiResult.reusabilitySummary}
                    </p>
                    <p className="text-slate-600">
                      Key materials: {aiResult.materialHighlights.join(' · ')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Address */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                4. Pickup address & contact
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Used strictly locally in this prototype to match nearby collectors.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="City">
                <Select
                  value={pickupCity}
                  onChange={(e) => setPickupCity(e.target.value as IndianCity)}
                >
                  {BRAND.cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Area / Locality" error={errors.area}>
                <Input
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g., Indiranagar, RS Puram"
                />
              </Field>
              <Field label="Contact phone" error={errors.phone}>
                <Input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98400 00000"
                />
              </Field>
            </div>
            <Field label="Full pickup address" error={errors.address}>
              <Textarea
                rows={3}
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="Flat/house number, street, landmark, pincode"
              />
            </Field>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                5. Review listing before submitting
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Submitting creates a local listing and opens simulated collector quotations.
              </p>
            </div>

            <div className="grid sm:grid-cols-12 gap-6">
              <div className="sm:col-span-4">
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <SafeImage
                    src={images[0] ?? selectedCategory.image}
                    alt={model}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="sm:col-span-8 divide-y divide-slate-100 text-sm">
                <div className="pb-3 flex justify-between gap-4">
                  <span className="text-slate-500">Item</span>
                  <span className="font-semibold text-[#111827] text-right">
                    {brand} {model}
                  </span>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <span className="text-slate-500">Category · Condition</span>
                  <span className="text-[#111827] text-right">
                    {selectedCategory.name} · {condition}
                  </span>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <span className="text-slate-500">Age · Quantity · Weight</span>
                  <span className="text-[#111827] tabular-nums text-right">
                    {ageYears} yrs · Qty {quantity} · {formatWeight(estimatedWeightKg)}
                  </span>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <span className="text-slate-500">Expected price</span>
                  <span className="font-bold text-[#059669] tabular-nums text-right">
                    {formatINR(expectedPrice)}
                  </span>
                </div>
                <div className="pt-3 flex justify-between gap-4">
                  <span className="text-slate-500 shrink-0">Pickup location</span>
                  <span className="text-[#111827] text-right">
                    {pickupAddress}, {area}, {pickupCity}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-4 pt-6 border-t border-slate-100">
          <Button
            variant="outline"
            onClick={() => (step === 0 ? navigate('/') : setStep((s) => s - 1))}
          >
            <ArrowLeft className="w-4 h-4" />
            {step === 0 ? 'Cancel' : 'Back'}
          </Button>

          {step < STEPS.length - 1 ? (
            <Button onClick={handleNext}>
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating quotes...
                </>
              ) : (
                <>
                  Submit listing & view quotes
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </Surface>
    </div>
  );
};
