import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { ArrowRight } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { MONTHLY_ANALYTICS, WEEKLY_COLLECTOR_EARNINGS } from '../../data/analytics';
import { formatINR } from '../../utils/format';
import { Button, StatCell, StatusText, Surface } from '../../components/common/UI';

export const SourcerOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    sourcers,
    activeSourcerId,
    listings,
    quotations,
    pickups,
    rejectedRequestIds,
  } = useMarketplace();

  const partner = sourcers.find((s) => s.id === activeSourcerId) ?? sourcers[0];

  const incomingCount = useMemo(
    () =>
      listings.filter(
        (l) =>
          (l.status === 'open' || l.status === 'quoted') &&
          !rejectedRequestIds.includes(l.id)
      ).length,
    [listings, rejectedRequestIds]
  );

  const pendingQuotes = useMemo(
    () => quotations.filter((q) => q.status === 'pending').length,
    [quotations]
  );

  const scheduledCount = useMemo(
    () => pickups.filter((p) => p.status === 'scheduled' || p.status === 'accepted').length,
    [pickups]
  );

  const completedCount = useMemo(
    () => pickups.filter((p) => p.status === 'completed').length,
    [pickups]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            Partner overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {partner.businessName} · {partner.area}, {partner.city} · Avg rating {partner.rating.toFixed(1)}
          </p>
        </div>
        <Button onClick={() => navigate('/sourcer/requests')}>
          View incoming requests
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <StatCell label="Today's requests" value={String(incomingCount)} meta="Nearby open listings" />
        <StatCell label="Pending quotations" value={String(pendingQuotes)} meta="Awaiting customer reply" />
        <StatCell label="Scheduled pickups" value={String(scheduledCount)} meta="Upcoming slots" />
        <StatCell label="Completed pickups" value={String(partner.completedPickups + completedCount)} meta="All-time demo count" />
        <StatCell
          label="Monthly earnings"
          value={formatINR(partner.monthlyEarnings)}
          meta="Before demo commission"
          accent
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                Monthly collector earnings trend
              </h2>
              <p className="text-xs text-slate-500">12-month demo projection (₹)</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_ANALYTICS}>
                <defs>
                  <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(val) => [formatINR(Number(val)), 'Earnings']} />
                <Area type="monotone" dataKey="collectorEarnings" stroke="#059669" strokeWidth={2.5} fill="url(#earnGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="lg:col-span-5 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">Weekly pickup volume</h2>
            <p className="text-xs text-slate-500">Completed jobs this week (demo)</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_COLLECTOR_EARNINGS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="pickups" fill="#064E3B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      </div>

      <Surface className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#111827]">Active pickup schedule</h2>
          <button
            onClick={() => navigate('/sourcer/pickups')}
            className="text-xs font-medium text-[#059669] hover:text-[#064E3B] cursor-pointer"
          >
            Manage pickups
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-100 text-xs text-slate-500">
              <tr>
                <th className="py-3 pr-4 font-medium">Pickup ID</th>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Item</th>
                <th className="py-3 px-4 font-medium text-right">Agreed Value</th>
                <th className="py-3 pl-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pickups.slice(0, 5).map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-500">{p.id.toUpperCase()}</td>
                  <td className="py-3 px-4 text-[#111827]">{p.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{p.listingTitle}</td>
                  <td className="py-3 px-4 text-right font-medium tabular-nums text-[#111827]">
                    {formatINR(p.agreedPrice)}
                  </td>
                  <td className="py-3 pl-4">
                    <StatusText status={p.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
};
