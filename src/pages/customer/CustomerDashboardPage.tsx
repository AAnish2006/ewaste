import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bookmark, Package, Plus } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { CATEGORY_MAP } from '../../data/categories';
import { BRAND } from '../../config/brand';
import { IndianCity } from '../../types';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  EmptyState,
  Field,
  Input,
  PartnerAvatar,
  Select,
  StatCell,
  StatusText,
  Surface,
} from '../../components/common/UI';
import { cn } from '../../utils/cn';

type Tab = 'overview' | 'listings' | 'pickups' | 'saved' | 'settings';

export const CustomerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    customers,
    activeCustomerId,
    listings,
    quotations,
    pickups,
    transactions,
    sourcers,
    savedSourcerIds,
    toggleSavedSourcer,
    updateCustomerProfile,
  } = useMarketplace();

  const customer = customers.find((c) => c.id === activeCustomerId) ?? customers[0];
  const [tab, setTab] = useState<Tab>('overview');
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone);
  const [city, setCity] = useState<IndianCity>(customer.city);
  const [address, setAddress] = useState(customer.address);

  const myListings = useMemo(
    () => listings.filter((l) => l.customerId === customer.id || l.id === 'lst-101'),
    [customer.id, listings]
  );

  const myPickups = useMemo(
    () => pickups.filter((p) => p.customerId === customer.id),
    [customer.id, pickups]
  );

  const myTransactions = useMemo(
    () => transactions.filter((t) => t.customerName === customer.name),
    [customer.name, transactions]
  );

  const pendingQuoteCount = useMemo(
    () =>
      quotations.filter(
        (q) => q.status === 'pending' && myListings.some((l) => l.id === q.listingId)
      ).length,
    [myListings, quotations]
  );

  const savedCollectors = useMemo(
    () => sourcers.filter((s) => savedSourcerIds.includes(s.id)),
    [savedSourcerIds, sourcers]
  );

  const totalEarnings =
    customer.totalEarnings +
    myTransactions.reduce((sum, t) => sum + (t.id.length > 7 ? t.grossAmount : 0), 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(customer.id, { name, phone, city, address });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Customer dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Signed in as {customer.name} · {customer.area}, {customer.city} (demo profile)
          </p>
        </div>
        <Button onClick={() => navigate('/sell')}>
          <Plus className="w-4 h-4" />
          New listing
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell
          label="Total earnings (demo)"
          value={formatINR(totalEarnings)}
          meta={`${formatWeight(customer.eWasteKg)} recycled`}
          accent
        />
        <StatCell
          label="Active listings"
          value={String(myListings.length)}
          meta={`${pendingQuoteCount} pending quotes`}
        />
        <StatCell
          label="Scheduled pickups"
          value={String(myPickups.filter((p) => p.status !== 'completed').length)}
          meta="Track live milestones"
        />
        <StatCell
          label="Completed transactions"
          value={String(customer.totalSales)}
          meta="Mock receipt history"
        />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto scrollbar-none w-fit max-w-full">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'listings', label: 'My Listings' },
            { id: 'pickups', label: 'Pickups' },
            { id: 'saved', label: 'Saved Collectors' },
            { id: 'settings', label: 'Profile Settings' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              tab === item.id
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-slate-600 hover:text-[#111827]'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Surface className="lg:col-span-7 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#111827]">Recent listings</h2>
              <button
                onClick={() => setTab('listings')}
                className="text-xs font-medium text-[#059669] hover:text-[#064E3B] cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {myListings.slice(0, 4).map((l) => {
                const count = quotations.filter((q) => q.listingId === l.id).length;
                return (
                  <div
                    key={l.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111827] truncate">{l.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {CATEGORY_MAP[l.categoryId]?.name} · {count} quotes ·{' '}
                        {formatINR(l.expectedPrice)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/quotations/${l.id}`)}
                    >
                      View quotes
                    </Button>
                  </div>
                );
              })}
            </div>
          </Surface>

          <Surface className="lg:col-span-5 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#111827]">Recent activity</h2>
            <ul className="space-y-4 text-sm">
              {myPickups.slice(0, 4).map((p) => (
                <li
                  key={p.id}
                  onClick={() => navigate(`/track/${p.id}`)}
                  className="flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#111827] truncate">{p.listingTitle}</p>
                    <p className="text-xs text-slate-500">
                      {p.sourcerName} · {formatDateShort(p.scheduledDate)}
                    </p>
                  </div>
                  <StatusText status={p.status} />
                </li>
              ))}
            </ul>
          </Surface>
        </div>
      )}

      {/* Listings Tab */}
      {tab === 'listings' && (
        <Surface className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Listing</th>
                <th className="px-4 py-3.5 font-medium">Category</th>
                <th className="px-4 py-3.5 font-medium text-right">Expected</th>
                <th className="px-4 py-3.5 font-medium text-right">Quotes</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-6 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myListings.map((l) => {
                const count = quotations.filter((q) => q.listingId === l.id).length;
                return (
                  <tr key={l.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-medium text-[#111827]">{l.title}</td>
                    <td className="px-4 py-3.5 text-slate-600">{CATEGORY_MAP[l.categoryId]?.name}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">
                      {formatINR(l.expectedPrice)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{count}</td>
                    <td className="px-4 py-3.5">
                      <StatusText status={l.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/quotations/${l.id}`)}
                      >
                        Compare
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Surface>
      )}

      {/* Pickups Tab */}
      {tab === 'pickups' && (
        myPickups.length === 0 ? (
          <EmptyState
            icon={<Package className="w-5 h-5" />}
            title="No pickups scheduled yet"
            description="Accept a collector quotation to schedule your first doorstep pickup."
            action={<Button onClick={() => navigate('/sell')}>Create listing</Button>}
          />
        ) : (
          <Surface className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-100 text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-medium">ID</th>
                  <th className="px-4 py-3.5 font-medium">Item</th>
                  <th className="px-4 py-3.5 font-medium">Partner</th>
                  <th className="px-4 py-3.5 font-medium">Slot</th>
                  <th className="px-4 py-3.5 font-medium text-right">Payout</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 font-medium text-right">Track</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myPickups.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{p.id.toUpperCase()}</td>
                    <td className="px-4 py-3.5 font-medium text-[#111827]">{p.listingTitle}</td>
                    <td className="px-4 py-3.5 text-slate-600">{p.sourcerName}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                      {formatDateShort(p.scheduledDate)} · {p.timeSlot}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-medium text-[#111827]">
                      {formatINR(p.finalPrice)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusText status={p.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Button variant="outline" size="sm" onClick={() => navigate(`/track/${p.id}`)}>
                        Track
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Surface>
        )
      )}

      {/* Saved Collectors Tab */}
      {tab === 'saved' && (
        savedCollectors.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="w-5 h-5" />}
            title="No saved collectors"
            description="Bookmark preferred local collectors for quicker pickups next time."
            action={<Button onClick={() => navigate('/collectors')}>Browse collectors</Button>}
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {savedCollectors.map((s) => (
              <Surface key={s.id} className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <PartnerAvatar name={s.businessName} src={s.avatarUrl} tone={s.avatarTone} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827] truncate">{s.businessName}</p>
                    <p className="text-xs text-slate-500">
                      {s.area}, {s.city} · {s.rating.toFixed(1)} rating
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => toggleSavedSourcer(s.id)}>
                  Remove
                </Button>
              </Surface>
            ))}
          </div>
        )
      )}

      {/* Profile Settings Tab */}
      {tab === 'settings' && (
        <Surface className="p-6 max-w-2xl">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h2 className="text-base font-semibold text-[#111827]">Profile settings (local demo)</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name">
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </Field>
              <Field label="Phone number">
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </Field>
              <Field label="City">
                <Select value={city} onChange={(e) => setCity(e.target.value as IndianCity)}>
                  {BRAND.cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Default pickup address">
              <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
            </Field>
            <div className="pt-2">
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </Surface>
      )}
    </div>
  );
};
