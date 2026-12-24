import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, ShieldAlert } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import { CITY_COLLECTIONS, MONTHLY_ANALYTICS } from '../../data/analytics';
import { CategoryId, IncomingMaterialLog, Listing } from '../../types';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  StatCell,
  StatusText,
  Surface,
  Textarea,
} from '../../components/common/UI';

const DemoAuthNotice = () => (
  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl px-4 py-3 text-xs text-amber-900 flex items-start gap-2.5">
    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
    <span>
      <strong>Simulated verification notice:</strong> Facility authorization codes and partner verification statuses shown in this dashboard are fictional demo data and do not represent actual CPCB/SPCB regulatory approval.
    </span>
  </div>
);

export const RecyclerOverviewPage: React.FC = () => {
  const { recyclers, activeRecyclerId, listings, incomingMaterials, transactions } = useMarketplace();
  const recycler = recyclers.find((r) => r.id === activeRecyclerId) ?? recyclers[0];

  const bulkLots = useMemo(() => listings.filter((l) => l.isBulkLot), [listings]);
  const bulkTxns = useMemo(
    () => transactions.filter((t) => t.type === 'bulk_recycler'),
    [transactions]
  );
  const totalIncomingKg = incomingMaterials.reduce((s, m) => s + m.weightKg, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Recycler B2B overview
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {recycler.companyName} · {recycler.facilityLocation}, {recycler.city} · Ref {recycler.authorizationCode}
        </p>
      </div>

      <DemoAuthNotice />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell
          label="Monthly capacity"
          value={formatWeight(recycler.monthlyCapacityKg)}
          meta={`${formatWeight(recycler.processedKgYTD)} YTD (demo)`}
        />
        <StatCell
          label="Available bulk lots"
          value={String(bulkLots.length)}
          meta="Ready for B2B quotation"
          accent
        />
        <StatCell
          label="Incoming material"
          value={formatWeight(totalIncomingKg)}
          meta={`${incomingMaterials.length} recent batches`}
        />
        <StatCell
          label="Bulk purchase volume"
          value={formatINR(bulkTxns.reduce((s, t) => s + t.grossAmount, 0))}
          meta="Settled & processing"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-7 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">
            Monthly material intake trend (kg)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <defs>
                  <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#064E3B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#064E3B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => [`${Number(val).toLocaleString('en-IN')} kg`, 'Intake']} />
                <Area type="monotone" dataKey="volumeKg" stroke="#064E3B" strokeWidth={2.5} fill="url(#recGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Sourcing by city (kg)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CITY_COLLECTIONS} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="city" type="category" width={88} tick={{ fontSize: 12, fill: '#111827' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => [`${Number(val).toLocaleString('en-IN')} kg`, 'Collected']} />
                <Bar dataKey="kg" fill="#059669" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>
    </div>
  );
};

export const RecyclerBulkListingsPage: React.FC = () => {
  const { listings, activeSourcerId, submitQuotation } = useMarketplace();
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [quoteLot, setQuoteLot] = useState<Listing | null>(null);
  const [offeredPrice, setOfferedPrice] = useState(0);
  const [pickupDate, setPickupDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('Includes freight vehicle, weighbridge slip, and demo settlement.');

  const bulkLots = useMemo(() => {
    const base = listings.filter((l) => l.isBulkLot || l.estimatedWeightKg >= 10);
    return categoryFilter === 'all'
      ? base
      : base.filter((l) => l.categoryId === categoryFilter);
  }, [categoryFilter, listings]);

  const openQuote = (lot: Listing) => {
    setQuoteLot(lot);
    setOfferedPrice(Math.round((lot.expectedPrice * 1.05) / 100) * 100);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteLot) return;
    submitQuotation({
      listingId: quoteLot.id,
      sourcerId: activeSourcerId,
      offeredPrice,
      pickupDate,
      pickupTimeSlot: '10:00 AM – 2:00 PM',
      notes,
      isBulkQuote: true,
    });
    setQuoteLot(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Available bulk listings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Commercial & consolidated lots ready for direct B2B procurement bids.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All material categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-3.5 font-medium">Lot Description</th>
              <th className="px-4 py-3.5 font-medium">Category</th>
              <th className="px-4 py-3.5 font-medium">Location</th>
              <th className="px-4 py-3.5 font-medium text-right">Qty / Weight</th>
              <th className="px-4 py-3.5 font-medium text-right">Indicative Price</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="px-6 py-3.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bulkLots.map((lot) => (
              <tr key={lot.id} className="hover:bg-slate-50/60">
                <td className="px-6 py-4">
                  <p className="font-medium text-[#111827]">{lot.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{lot.customerName} · {lot.condition}</p>
                </td>
                <td className="px-4 py-4 text-slate-600">{CATEGORY_MAP[lot.categoryId]?.name}</td>
                <td className="px-4 py-4 text-slate-600">{lot.area}, {lot.city}</td>
                <td className="px-4 py-4 text-right tabular-nums text-[#111827]">
                  {lot.quantity} units · {formatWeight(lot.estimatedWeightKg)}
                </td>
                <td className="px-4 py-4 text-right tabular-nums font-semibold text-[#111827]">
                  {formatINR(lot.expectedPrice)}
                </td>
                <td className="px-4 py-4"><StatusText status={lot.status} /></td>
                <td className="px-6 py-4 text-right">
                  <Button size="sm" onClick={() => openQuote(lot)}>
                    Submit bulk quote
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>

      <Modal
        open={Boolean(quoteLot)}
        onClose={() => setQuoteLot(null)}
        title="Submit bulk quotation"
        description={quoteLot ? `${quoteLot.title} · ${formatWeight(quoteLot.estimatedWeightKg)}` : ''}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Total offered price (₹)">
            <Input
              type="number"
              min={1000}
              step={100}
              value={offeredPrice}
              onChange={(e) => setOfferedPrice(Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Proposed pickup date">
            <Input
              type="date"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              required
            />
          </Field>
          <Field label="Logistics & grading notes">
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setQuoteLot(null)}>Cancel</Button>
            <Button type="submit">Submit bulk bid</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const RecyclerSuppliersPage: React.FC = () => {
  const { sourcers, transactions } = useMarketplace();
  const bulkTxns = transactions.filter((t) => t.type === 'bulk_recycler');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Suppliers & purchase history
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Directory of collection partners supplying bulk lots and completed purchase orders.
        </p>
      </div>

      <Surface className="overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-[#111827]">Purchase history (demo)</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Supplier</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium text-right">Weight</th>
              <th className="px-4 py-3 font-medium text-right">Total Value</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bulkTxns.map((t) => (
              <tr key={t.id}>
                <td className="px-6 py-3.5 font-medium text-[#111827]">{t.listingTitle}</td>
                <td className="px-4 py-3.5 text-slate-600">{t.sourcerName}</td>
                <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums">{formatDateShort(t.date)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{formatWeight(t.weightKg)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums font-semibold text-[#111827]">{formatINR(t.grossAmount)}</td>
                <td className="px-6 py-3.5"><StatusText status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>

      <Surface className="overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-[#111827]">Active collection suppliers</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">Partner</th>
              <th className="px-4 py-3 font-medium">City</th>
              <th className="px-4 py-3 font-medium">Categories</th>
              <th className="px-4 py-3 font-medium text-right">Rating</th>
              <th className="px-6 py-3 font-medium">Verification (Demo)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sourcers.map((s) => (
              <tr key={s.id}>
                <td className="px-6 py-3.5">
                  <p className="font-medium text-[#111827]">{s.businessName}</p>
                  <p className="text-xs text-slate-500">{s.ownerName} · {s.phone}</p>
                </td>
                <td className="px-4 py-3.5 text-slate-600">{s.city}</td>
                <td className="px-4 py-3.5 text-xs text-slate-600">
                  {s.categories.slice(0, 3).map((c) => CATEGORY_MAP[c]?.name).join(' · ')}
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{s.rating.toFixed(1)}</td>
                <td className="px-6 py-3.5"><StatusText status={s.verificationStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </div>
  );
};

export const RecyclerIncomingPage: React.FC = () => {
  const {
    incomingMaterials,
    activeRecyclerId,
    addIncomingMaterial,
    updateMaterialStatus,
    sourcers,
  } = useMarketplace();
  const [modalOpen, setModalOpen] = useState(false);
  const [batchCode, setBatchCode] = useState(`RL-BLR-${Math.floor(2500 + Math.random() * 499)}`);
  const [supplierName, setSupplierName] = useState(sourcers[0].businessName);
  const [categoryId, setCategoryId] = useState<CategoryId>('circuit-boards');
  const [weightKg, setWeightKg] = useState(125);
  const [unitPrice, setUnitPrice] = useState(1450);
  const [grade, setGrade] = useState<IncomingMaterialLog['grade']>('B — Component Harvest');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addIncomingMaterial({
      recyclerId: activeRecyclerId,
      batchCode,
      supplierName,
      categoryId,
      weightKg,
      unitPrice,
      totalValue: weightKg * unitPrice,
      receivedDate: new Date().toISOString().split('T')[0],
      grade,
      status: 'inspected',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Incoming material records
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Weighbridge logs, sorting grades, and recovery workflow status.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Log incoming batch
        </Button>
      </div>

      <Surface className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-3.5 font-medium">Batch</th>
              <th className="px-4 py-3.5 font-medium">Supplier</th>
              <th className="px-4 py-3.5 font-medium">Category</th>
              <th className="px-4 py-3.5 font-medium">Grade</th>
              <th className="px-4 py-3.5 font-medium text-right">Weight</th>
              <th className="px-4 py-3.5 font-medium text-right">Value</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="px-6 py-3.5 font-medium text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {incomingMaterials.map((m) => (
              <tr key={m.id}>
                <td className="px-6 py-3.5 font-mono text-xs text-[#111827]">{m.batchCode}</td>
                <td className="px-4 py-3.5 text-slate-700">{m.supplierName}</td>
                <td className="px-4 py-3.5 text-slate-600">{CATEGORY_MAP[m.categoryId]?.name}</td>
                <td className="px-4 py-3.5 text-xs text-slate-600">{m.grade}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatWeight(m.weightKg)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums font-medium text-[#111827]">{formatINR(m.totalValue)}</td>
                <td className="px-4 py-3.5"><StatusText status={m.status} /></td>
                <td className="px-6 py-3.5 text-right">
                  {m.status !== 'processed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateMaterialStatus(
                          m.id,
                          m.status === 'inspected' ? 'in_sorting' : 'processed'
                        )
                      }
                    >
                      {m.status === 'inspected' ? 'Start sorting' : 'Mark processed'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record incoming batch">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Batch code">
              <Input value={batchCode} onChange={(e) => setBatchCode(e.target.value)} required />
            </Field>
            <Field label="Supplier">
              <Select value={supplierName} onChange={(e) => setSupplierName(e.target.value)}>
                {sourcers.map((s) => (
                  <option key={s.id} value={s.businessName}>{s.businessName}</option>
                ))}
              </Select>
            </Field>
            <Field label="Category">
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value as CategoryId)}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Grade">
              <Select value={grade} onChange={(e) => setGrade(e.target.value as IncomingMaterialLog['grade'])}>
                <option>A — Refurbish</option>
                <option>B — Component Harvest</option>
                <option>C — Smelt / Recover</option>
              </Select>
            </Field>
            <Field label="Weight (kg)">
              <Input type="number" min={1} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} required />
            </Field>
            <Field label="Unit rate (₹ / kg)">
              <Input type="number" min={10} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} required />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save batch</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
