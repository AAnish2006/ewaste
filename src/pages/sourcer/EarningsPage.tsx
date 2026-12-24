import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMarketplace } from '../../context/MarketplaceContext';
import { WEEKLY_COLLECTOR_EARNINGS } from '../../data/analytics';
import { formatDateShort, formatINR, formatWeight } from '../../utils/format';
import { StatCell, StatusText, Surface } from '../../components/common/UI';

export const EarningsPage: React.FC = () => {
  const { transactions, config } = useMarketplace();
  const collectorTxns = transactions.filter((t) => t.type === 'customer_sale');

  const totalGross = collectorTxns.reduce((sum, t) => sum + t.grossAmount, 0);
  const totalCommission = collectorTxns.reduce((sum, t) => sum + t.commissionAmount, 0);
  const weeklyTotal = WEEKLY_COLLECTOR_EARNINGS.reduce((s, d) => s + d.earnings, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
          Earnings & payouts
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Simulated financial ledger and platform fee breakdown ({config.commissionPercent}% demo fee).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCell label="Total settled GMV" value={formatINR(totalGross)} accent />
        <StatCell label="Weekly earnings (demo)" value={formatINR(weeklyTotal)} meta="Last 7 days" />
        <StatCell label="Platform commission" value={formatINR(totalCommission)} meta={`${config.commissionPercent}% avg rate`} />
        <StatCell label="Net retained" value={formatINR(totalGross - totalCommission)} meta="After demo commission" />
      </div>

      <Surface className="p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#111827]">Daily earnings (this week)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WEEKLY_COLLECTOR_EARNINGS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val) => [formatINR(Number(val)), 'Earnings']} />
              <Bar dataKey="earnings" fill="#059669" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Surface>

      <Surface className="overflow-x-auto">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-[#111827]">Transaction history</h2>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-100 text-xs text-slate-500">
            <tr>
              <th className="px-6 py-3 font-medium">Txn ID</th>
              <th className="px-4 py-3 font-medium">Item</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium text-right">Weight</th>
              <th className="px-4 py-3 font-medium text-right">Gross</th>
              <th className="px-4 py-3 font-medium text-right">Commission</th>
              <th className="px-4 py-3 font-medium text-right">Net</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {collectorTxns.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{t.id.toUpperCase()}</td>
                <td className="px-4 py-3.5 font-medium text-[#111827]">{t.listingTitle}</td>
                <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">{formatDateShort(t.date)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-slate-600">{formatWeight(t.weightKg)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-[#111827]">{formatINR(t.grossAmount)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums text-slate-500">-{formatINR(t.commissionAmount)}</td>
                <td className="px-4 py-3.5 text-right tabular-nums font-semibold text-[#059669]">{formatINR(t.netPayout)}</td>
                <td className="px-6 py-3.5"><StatusText status={t.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </div>
  );
};
