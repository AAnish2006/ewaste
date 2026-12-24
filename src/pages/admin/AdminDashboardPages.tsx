import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Search, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  CATEGORY_DISTRIBUTION,
  CITY_COLLECTIONS,
  MONTHLY_ANALYTICS,
} from '../../data/analytics';
import { CATEGORIES, CATEGORY_MAP } from '../../data/categories';
import { BRAND } from '../../config/brand';
import { IndianCity } from '../../types';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import {
  Button,
  Field,
  Input,
  PartnerAvatar,
  StatCell,
  StatusText,
  Surface,
} from '../../components/common/UI';
import { cn } from '../../utils/cn';

export const AdminOverviewPage: React.FC = () => {
  const { customers, sourcers, recyclers, listings, pickups, transactions } = useMarketplace();
  const totalGMV =
    MONTHLY_ANALYTICS.reduce((s, m) => s + m.gmv, 0) +
    transactions.reduce((s, t) => s + t.grossAmount, 0);
  const totalRevenue = MONTHLY_ANALYTICS.reduce((s, m) => s + m.revenue, 0);
  const totalKg = MONTHLY_ANALYTICS.reduce((s, m) => s + m.volumeKg, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Platform overview
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Enterprise demonstration KPIs across all 5 Indian pilot cities.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Total customers" value={String(customers.length)} meta="15 sample accounts" />
        <StatCell label="Collection partners" value={String(sourcers.length)} meta={`${sourcers.filter((s) => s.verificationStatus === 'verified').length} verified (demo)`} />
        <StatCell label="Recyclers" value={String(recyclers.length)} meta="B2B recovery network" />
        <StatCell label="Active listings" value={String(listings.filter((l) => l.status !== 'completed').length)} meta={`${listings.length} total listings`} />
        <StatCell label="Completed pickups" value={String(pickups.filter((p) => p.status === 'completed').length + 5068)} meta="12-month demo total" />
        <StatCell label="Marketplace GMV" value={formatINR(totalGMV)} meta="Trailing 12 months (demo)" accent />
        <StatCell label="Platform revenue" value={formatINR(totalRevenue)} meta="Simulated commissions" />
        <StatCell label="Total e-waste collected" value={formatWeight(totalKg)} meta="Simulated recovery mass" />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-8 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Monthly marketplace GMV (₹)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <defs>
                  <linearGradient id="adminGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(val) => [formatINR(Number(val)), 'GMV']} />
                <Area type="monotone" dataKey="gmv" stroke="#059669" strokeWidth={2.5} fill="url(#adminGmv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="lg:col-span-4 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Pending verifications</h2>
          <div className="divide-y divide-slate-100">
            {[
              ...sourcers.filter((s) => s.verificationStatus === 'pending').map((s) => ({
                id: s.id,
                name: s.businessName,
                type: 'Collector',
                city: s.city,
              })),
              ...recyclers.filter((r) => r.verificationStatus === 'pending').map((r) => ({
                id: r.id,
                name: r.companyName,
                type: 'Recycler',
                city: r.city,
              })),
            ].map((item) => (
              <div key={item.id} className="py-3 text-sm">
                <p className="font-medium text-[#111827]">{item.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.type} · {item.city} · Awaiting review
                </p>
              </div>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { customers, sourcers, recyclers } = useMarketplace();
  const [tab, setTab] = useState<'customers' | 'business' | 'sourcers' | 'recyclers'>('customers');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">User management</h1>
          <p className="text-sm text-slate-500 mt-1">Customers, business accounts, collectors, and recyclers.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search accounts..." className="pl-9" />
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto scrollbar-none max-w-full">
        {(
          [
            { id: 'customers', label: `Customers (${customers.length})` },
            { id: 'business', label: `Business (${customers.filter((c) => c.accountType === 'Business').length})` },
            { id: 'sourcers', label: `Sourcers (${sourcers.length})` },
            { id: 'recyclers', label: `Recyclers (${recyclers.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
              tab === item.id ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Surface className="overflow-x-auto">
        {(tab === 'customers' || tab === 'business') && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Name</th>
                <th className="px-4 py-3.5 font-medium">Phone</th>
                <th className="px-4 py-3.5 font-medium">City</th>
                <th className="px-4 py-3.5 font-medium">Type</th>
                <th className="px-4 py-3.5 font-medium text-right">Total Sales</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers
                .filter((c) => (tab === 'business' ? c.accountType === 'Business' : true))
                .filter((c) => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q))
                .map((c) => (
                  <tr key={c.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[#111827]">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-slate-600">{c.phone}</td>
                    <td className="px-4 py-3.5 text-slate-600">{c.city}</td>
                    <td className="px-4 py-3.5 text-slate-600">{c.accountType}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-medium text-[#111827]">{formatINR(c.totalEarnings)}</td>
                    <td className="px-6 py-3.5"><StatusText status={c.status} /></td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'sourcers' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Partner</th>
                <th className="px-4 py-3.5 font-medium">City</th>
                <th className="px-4 py-3.5 font-medium text-right">Pickups</th>
                <th className="px-4 py-3.5 font-medium text-right">Rating</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sourcers
                .filter((s) => !q || s.businessName.toLowerCase().includes(q) || s.city.toLowerCase().includes(q))
                .map((s) => (
                  <tr key={s.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[#111827]">{s.businessName}</p>
                      <p className="text-xs text-slate-500">{s.ownerName} · {s.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{s.city}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-slate-700">{s.completedPickups}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{s.rating.toFixed(1)}</td>
                    <td className="px-6 py-3.5"><StatusText status={s.verificationStatus} /></td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {tab === 'recyclers' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Company</th>
                <th className="px-4 py-3.5 font-medium">City</th>
                <th className="px-4 py-3.5 font-medium">Ref Code (Demo)</th>
                <th className="px-4 py-3.5 font-medium text-right">Capacity / mo</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recyclers
                .filter((r) => !q || r.companyName.toLowerCase().includes(q) || r.city.toLowerCase().includes(q))
                .map((r) => (
                  <tr key={r.id}>
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[#111827]">{r.companyName}</p>
                      <p className="text-xs text-slate-500">{r.contactName} · {r.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{r.city}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{r.authorizationCode}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatWeight(r.monthlyCapacityKg)}</td>
                    <td className="px-6 py-3.5"><StatusText status={r.verificationStatus} /></td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </Surface>
    </div>
  );
};

export const AdminVerificationPage: React.FC = () => {
  const { sourcers, recyclers, updatePartnerVerification } = useMarketplace();

  const records = [
    ...sourcers.map((s) => ({
      entityType: 'sourcer' as const,
      id: s.id,
      name: s.businessName,
      sub: `${s.ownerName} · Collector · ${s.city}`,
      status: s.verificationStatus,
      docs: s.documents,
      avatar: s.avatarUrl,
      tone: s.avatarTone,
    })),
    ...recyclers.map((r) => ({
      entityType: 'recycler' as const,
      id: r.id,
      name: r.companyName,
      sub: `${r.contactName} · Recycler · ${r.city}`,
      status: r.verificationStatus,
      docs: r.documents,
      avatar: undefined,
      tone: 'bg-slate-900 text-white',
    })),
  ].sort((a, b) => (a.status === 'pending' ? -1 : b.status === 'pending' ? 1 : 0));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Partner verification queue
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Simulated KYC document approvals — actions update local prototype state only.
        </p>
      </div>

      <div className="grid gap-4">
        {records.map((rec) => (
          <Surface key={`${rec.entityType}-${rec.id}`} className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <PartnerAvatar name={rec.name} src={rec.avatar} tone={rec.tone} />
                <div>
                  <h3 className="text-base font-semibold text-[#111827]">{rec.name}</h3>
                  <p className="text-xs text-slate-500">{rec.sub}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusText status={rec.status} />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={rec.status === 'verified'}
                  onClick={() => updatePartnerVerification(rec.entityType, rec.id, 'verified')}
                >
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={rec.status === 'rejected'}
                  onClick={() => updatePartnerVerification(rec.entityType, rec.id, 'rejected')}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </Button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              {rec.docs.map((d) => (
                <div key={d.id} className="bg-[#F8FAFC] rounded-xl p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#111827]">{d.label}</span>
                    <StatusText status={d.status} />
                  </div>
                  <p className="font-mono text-slate-500">{d.docNumber}</p>
                </div>
              ))}
            </div>
          </Surface>
        ))}
      </div>
    </div>
  );
};

export const AdminMarketplacePage: React.FC = () => {
  const { listings, quotations, pickups, transactions, disputes, updateDisputeStatus } =
    useMarketplace();
  const [tab, setTab] = useState<'listings' | 'quotations' | 'pickups' | 'transactions' | 'disputes'>('listings');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Marketplace management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Inspect live demo records across listings, quotes, pickups, ledger entries, and disputes.
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit overflow-x-auto scrollbar-none max-w-full">
        {(
          [
            { id: 'listings', label: `Listings (${listings.length})` },
            { id: 'quotations', label: `Quotes (${quotations.length})` },
            { id: 'pickups', label: `Pickups (${pickups.length})` },
            { id: 'transactions', label: `Transactions (${transactions.length})` },
            { id: 'disputes', label: `Disputes (${disputes.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              'px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer tabular-nums',
              tab === t.id ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Surface className="overflow-x-auto">
        {tab === 'listings' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Item</th>
                <th className="px-4 py-3.5 font-medium">Customer</th>
                <th className="px-4 py-3.5 font-medium">City</th>
                <th className="px-4 py-3.5 font-medium text-right">Expected</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((l) => (
                <tr key={l.id}>
                  <td className="px-6 py-3.5 font-medium text-[#111827]">{l.title}</td>
                  <td className="px-4 py-3.5 text-slate-600">{l.customerName}</td>
                  <td className="px-4 py-3.5 text-slate-600">{l.city}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatINR(l.expectedPrice)}</td>
                  <td className="px-6 py-3.5"><StatusText status={l.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'quotations' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Listing ID</th>
                <th className="px-4 py-3.5 font-medium">Partner</th>
                <th className="px-4 py-3.5 font-medium">Slot</th>
                <th className="px-4 py-3.5 font-medium text-right">Offer</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.slice(0, 20).map((q) => (
                <tr key={q.id}>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{q.listingId}</td>
                  <td className="px-4 py-3.5 font-medium text-[#111827]">{q.sourcerName}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">{q.pickupDate} · {q.pickupTimeSlot}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums font-medium text-[#111827]">{formatINR(q.offeredPrice)}</td>
                  <td className="px-6 py-3.5"><StatusText status={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'pickups' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">ID</th>
                <th className="px-4 py-3.5 font-medium">Item</th>
                <th className="px-4 py-3.5 font-medium">Partner</th>
                <th className="px-4 py-3.5 font-medium text-right">Payout</th>
                <th className="px-6 py-3.5 font-medium">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pickups.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{p.id.toUpperCase()}</td>
                  <td className="px-4 py-3.5 font-medium text-[#111827]">{p.listingTitle}</td>
                  <td className="px-4 py-3.5 text-slate-600">{p.sourcerName}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatINR(p.finalPrice)}</td>
                  <td className="px-6 py-3.5"><StatusText status={p.stage} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'transactions' && (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-medium">Txn</th>
                <th className="px-4 py-3.5 font-medium">Listing / Batch</th>
                <th className="px-4 py-3.5 font-medium">Date</th>
                <th className="px-4 py-3.5 font-medium text-right">Gross</th>
                <th className="px-4 py-3.5 font-medium text-right">Commission</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{t.id.toUpperCase()}</td>
                  <td className="px-4 py-3.5 font-medium text-[#111827]">{t.listingTitle}</td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums">{formatDateShort(t.date)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatINR(t.grossAmount)}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-emerald-700 font-medium">{formatINR(t.commissionAmount)}</td>
                  <td className="px-6 py-3.5"><StatusText status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'disputes' && (
          <div className="divide-y divide-slate-100">
            {disputes.map((d) => (
              <div key={d.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#111827]">{d.listingTitle}</p>
                  <p className="text-xs text-slate-500">
                    {d.raisedBy} · {d.city} · Disputed {formatINR(d.amountDisputed)}
                  </p>
                  <p className="text-xs text-slate-700">{d.reason}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusText status={d.status} />
                  {d.status !== 'resolved' && (
                    <Button size="sm" variant="outline" onClick={() => updateDisputeStatus(d.id, 'resolved')}>
                      Mark resolved
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
};

export const AdminAnalyticsPage: React.FC = () => {
  const { sourcers } = useMarketplace();
  const topPartners = [...sourcers]
    .sort((a, b) => b.completedPickups - a.completedPickups)
    .slice(0, 6)
    .map((s) => ({ name: s.businessName.split(' ')[0], pickups: s.completedPickups }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Marketplace analytics</h1>
        <p className="text-sm text-slate-500 mt-1">12 months of fictional Indian e-waste marketplace metrics.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Monthly transaction volume (kg)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="volumeKg" stroke="#059669" fill="#D1FAE5" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Category distribution (%)</h2>
          <div className="h-64 flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CATEGORY_DISTRIBUTION} dataKey="share" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={2}>
                  {CATEGORY_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${val}%`, 'Share']} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="space-y-1.5 text-xs shrink-0 pr-2">
              {CATEGORY_DISTRIBUTION.map((c) => (
                <li key={c.name} className="flex items-center gap-2 text-slate-600 tabular-nums">
                  <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: c.color }} />
                  <span>{c.name}</span>
                  <span className="font-semibold text-[#111827]">{c.share}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Surface>

        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">City-wise collections (kg)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CITY_COLLECTIONS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="kg" fill="#064E3B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Marketplace revenue (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => [formatINR(Number(val)), 'Revenue']} />
                <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Customer growth (new/month)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_ANALYTICS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="newCustomers" fill="#0F766E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111827]">Top partner performance (pickups)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPartners} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 12, fill: '#111827' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="pickups" fill="#059669" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>
    </div>
  );
};

export const AdminConfigPage: React.FC = () => {
  const { config, updateConfig, toggleServiceCity, toggleDisabledCategory } = useMarketplace();
  const [commission, setCommission] = useState(config.commissionPercent);
  const [bulkCommission, setBulkCommission] = useState(config.bulkCommissionPercent);
  const [minWeight, setMinWeight] = useState(config.minPickupWeightKg);
  const [radius, setRadius] = useState(config.defaultServiceRadiusKm);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig({
      commissionPercent: commission,
      bulkCommissionPercent: bulkCommission,
      minPickupWeightKg: minWeight,
      defaultServiceRadiusKm: radius,
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Platform configuration
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Mock controls for commission rates, active categories, and service cities.
        </p>
      </div>

      <Surface className="p-6">
        <form onSubmit={handleSave} className="space-y-5">
          <h2 className="text-base font-semibold text-[#111827]">Commission & pickup rules</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Standard commission (%)">
              <Input type="number" min={0} max={30} value={commission} onChange={(e) => setCommission(Number(e.target.value))} />
            </Field>
            <Field label="Bulk B2B commission (%)">
              <Input type="number" min={0} max={20} value={bulkCommission} onChange={(e) => setBulkCommission(Number(e.target.value))} />
            </Field>
            <Field label="Minimum pickup weight (kg)">
              <Input type="number" min={0.5} step={0.5} value={minWeight} onChange={(e) => setMinWeight(Number(e.target.value))} />
            </Field>
            <Field label="Default collector radius (km)">
              <Input type="number" min={5} max={100} value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
            </Field>
          </div>
          <Button type="submit">Save settings</Button>
        </form>
      </Surface>

      <Surface className="p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Service locations</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {BRAND.cities.map((c: IndianCity) => {
            const active = config.serviceCities[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleServiceCity(c)}
                className={cn(
                  'px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-emerald-50 border-emerald-200 text-[#064E3B]'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                )}
              >
                {c} · {active ? 'Active' : 'Off'}
              </button>
            );
          })}
        </div>
      </Surface>

      <Surface className="p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Marketplace categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const enabled = !config.disabledCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleDisabledCategory(cat.id)}
                className={cn(
                  'px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer',
                  enabled
                    ? 'bg-white border-emerald-200 text-[#111827]'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                )}
              >
                <span className="truncate">{CATEGORY_MAP[cat.id]?.name}</span>
                <span className={enabled ? 'text-emerald-700' : 'text-slate-400'}>
                  {enabled ? 'On' : 'Off'}
                </span>
              </button>
            );
          })}
        </div>
      </Surface>
    </div>
  );
};
