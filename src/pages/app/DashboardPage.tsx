import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  Flame,
  PiggyBank,
  ShieldAlert,
  Skull,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { convertFromINR, formatCurrency } from '@/src/utils/currency';
import {
  buildCategoryBreakdown,
  buildSixMonthTrend,
  calculateDashboardMetrics,
} from '@/src/utils/calculations';
import { daysUntil, formatShortDate, isWithinNextDays } from '@/src/utils/dates';
import { getMonthlyCostINR } from '@/src/utils/vampire';
import { Badge, Button, Card, ProgressRing, StatCard } from '@/src/components/ui';

import type { AppTab } from '@/src/components/shell/Sidebar';

interface DashboardPageProps {
  onReviewSubscription: (sub: Subscription) => void;
  onSlaySubscription: (sub: Subscription) => void;
  onOpenScan: () => void;
  onNavigateTab?: (tab: AppTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onReviewSubscription,
  onSlaySubscription,
  onOpenScan,
  onNavigateTab,
}) => {
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const savingsHistory = useSubSlayerStore((s) => s.savingsHistory);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const reducedMotion = useReducedMotion();

  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [pinnedCategory, setPinnedCategory] = useState<string | null>(null);
  const [trendMode, setTrendMode] = useState<'leakage' | 'projected'>('leakage');
  const activeCategory = hoveredCategory ?? pinnedCategory;

  const metrics = calculateDashboardMetrics(subscriptions, savingsHistory);
  const trendData = buildSixMonthTrend(subscriptions).map((pt) => {
    const cleanSpendINR = Math.max(0, pt.spend - pt.vampireSpend);
    return {
      month: pt.month,
      spend: Number(convertFromINR(pt.spend, currency).toFixed(2)),
      vampireSpend: Number(convertFromINR(pt.vampireSpend, currency).toFixed(2)),
      cleanSpend: Number(convertFromINR(cleanSpendINR, currency).toFixed(2)),
      rawSpendINR: pt.spend,
      rawVampireINR: pt.vampireSpend,
      rawCleanINR: cleanSpendINR,
    };
  });

  const categories = buildCategoryBreakdown(subscriptions).map((c) => ({
    ...c,
    displayValue: Number(convertFromINR(c.amount, currency).toFixed(2)),
  }));

  const upcomingRenewals = subscriptions
    .filter(
      (s) =>
        (s.status === 'active' || s.status === 'trial') &&
        isWithinNextDays(s.nextBillingDate, 30)
    )
    .sort((a, b) => daysUntil(a.nextBillingDate) - daysUntil(b.nextBillingDate));

  const vampireAlerts = subscriptions
    .filter(
      (s) => (s.status === 'active' || s.status === 'trial') && s.isVampire
    )
    .sort(
      (a, b) =>
        getMonthlyCostINR(b.cost, b.billingCycle) -
        getMonthlyCostINR(a.cost, a.billingCycle)
    );

  const scoreToneText =
    metrics.vampireScore === 0
      ? 'Zero waste detected'
      : metrics.vampireScore < 30
        ? 'Low leak exposure'
        : metrics.vampireScore < 60
          ? 'Moderate vampire drain'
          : 'Critical recurring leak';

  return (
    <div className="space-y-6">
      {/* 6 Animated Stat Cards */}
      <section aria-label="Key spend metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard
          label="Monthly Spend"
          value={convertFromINR(metrics.monthlySpend, currency)}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(v) => {
            const inr = currency === 'INR' ? v : v / (convertFromINR(1, currency) || 1);
            return formatCurrency(inr, currency);
          }}
          sublabel={`${metrics.activeCount} active & trial plans`}
          icon={<Wallet className="h-4 w-4" />}
          tone="violet"
          onClick={onNavigateTab ? () => onNavigateTab('subscriptions') : undefined}
        />

        <StatCard
          label="Annual Projection"
          value={convertFromINR(metrics.annualSpend, currency)}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(v) => {
            const inr = currency === 'INR' ? v : v / (convertFromINR(1, currency) || 1);
            return formatCurrency(inr, currency);
          }}
          sublabel="Normalized 12-month run rate"
          icon={<TrendingUp className="h-4 w-4" />}
          tone="cyan"
          onClick={onNavigateTab ? () => onNavigateTab('subscriptions') : undefined}
        />

        <StatCard
          label="Vampire Drain / mo"
          value={convertFromINR(metrics.vampireDrainMonthly, currency)}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(v) => {
            const inr = currency === 'INR' ? v : v / (convertFromINR(1, currency) || 1);
            return formatCurrency(inr, currency);
          }}
          sublabel={`${metrics.vampireCount} flagged subscriptions`}
          icon={<Flame className="h-4 w-4" />}
          tone="crimson"
          onClick={onOpenScan}
        />

        <StatCard
          label="Total Saved"
          value={convertFromINR(metrics.totalSavedAllTime, currency)}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(v) => {
            const inr = currency === 'INR' ? v : v / (convertFromINR(1, currency) || 1);
            return formatCurrency(inr, currency);
          }}
          sublabel={`${savingsHistory.length} slain subscription${savingsHistory.length === 1 ? '' : 's'}`}
          icon={<PiggyBank className="h-4 w-4" />}
          tone="emerald"
          onClick={onNavigateTab ? () => onNavigateTab('savings') : undefined}
        />

        <StatCard
          label="Active Subscriptions"
          value={metrics.activeCount}
          sublabel="Paused & cancelled excluded"
          icon={<Activity className="h-4 w-4" />}
          tone="default"
          onClick={onNavigateTab ? () => onNavigateTab('subscriptions') : undefined}
        />

        <StatCard
          label="Upcoming 30d Renewals"
          value={convertFromINR(metrics.upcoming30dTotal, currency)}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(v) => {
            const inr = currency === 'INR' ? v : v / (convertFromINR(1, currency) || 1);
            return formatCurrency(inr, currency);
          }}
          sublabel={`${metrics.upcoming30dCount} charges due within 30 days`}
          icon={<CalendarClock className="h-4 w-4" />}
          tone="amber"
          onClick={onNavigateTab ? () => onNavigateTab('subscriptions') : undefined}
        />
      </section>

      {/* Middle Row: Vampire Score Ring + 6-Month Spending Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card className="lg:col-span-4 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Vampire Score</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Proportion of recurring spend wasted
              </p>
            </div>
            <Badge
              variant={
                metrics.vampireScore < 30
                  ? 'emerald'
                  : metrics.vampireScore < 60
                    ? 'amber'
                    : 'crimson'
              }
            >
              {metrics.vampireScore}/100
            </Badge>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <ProgressRing
              value={metrics.vampireScore}
              max={100}
              size={168}
              strokeWidth={13}
              interpolateSeverity
              label="Risk Index"
              sublabel={scoreToneText}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08] text-xs">
            <span className="text-slate-400">Potential yearly recovery</span>
            <span className="font-mono tabular-nums font-semibold text-[#34D399]">
              {formatCurrency(metrics.vampireDrainMonthly * 12, currency)}/yr
            </span>
          </div>
        </Card>

        <Card className="lg:col-span-8 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                6-Month Spending Trend
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {trendMode === 'leakage'
                  ? 'Total recurring spend vs. flagged vampire leakage'
                  : 'Current recurring spend vs. lean spend after slaying vampires'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0B1020] border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setTrendMode('leakage')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    trendMode === 'leakage'
                      ? 'bg-[#121A33] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Leakage
                </button>
                <button
                  type="button"
                  onClick={() => setTrendMode('projected')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    trendMode === 'projected'
                      ? 'bg-[#121A33] text-[#34D399]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  If Slain
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#7C3AED]" />
                  Total Spend
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      trendMode === 'leakage' ? 'bg-[#FF2D55]' : 'bg-[#10B981]'
                    }`}
                  />
                  {trendMode === 'leakage' ? 'Vampire Drain' : 'After Slay'}
                </span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trendData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="trend-total-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="trend-vampire-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF2D55" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#FF2D55" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="trend-clean-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#64748B"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(val) => {
                    const inr =
                      currency === 'INR'
                        ? Number(val)
                        : Number(val) / (convertFromINR(1, currency) || 1);
                    return formatCurrency(inr, currency, { compact: true, decimals: 0 });
                  }}
                />
                <RechartsTooltip
                  cursor={{ stroke: 'rgba(34,211,238,0.35)', strokeWidth: 1 }}
                  wrapperStyle={{
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as {
                      rawSpendINR: number;
                      rawVampireINR: number;
                      rawCleanINR: number;
                    };
                    return (
                      <div className="glass-raised rounded-xl px-3.5 py-2.5 text-xs space-y-1 shadow-2xl">
                        <p className="font-semibold text-white">{label}</p>
                        <p className="text-[#C4B5FD] font-mono tabular-nums">
                          Total: {formatCurrency(row.rawSpendINR, currency)}
                        </p>
                        {trendMode === 'leakage' ? (
                          <p className="text-[#FF6B86] font-mono tabular-nums">
                            Vampire: {formatCurrency(row.rawVampireINR, currency)}
                          </p>
                        ) : (
                          <p className="text-[#34D399] font-mono tabular-nums">
                            After Slay: {formatCurrency(row.rawCleanINR, currency)}
                          </p>
                        )}
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="spend"
                  stroke="#7C3AED"
                  strokeWidth={2.5}
                  fill="url(#trend-total-grad)"
                  isAnimationActive={!reducedMotion}
                  animationDuration={700}
                />
                <Area
                  type="monotone"
                  dataKey={trendMode === 'leakage' ? 'vampireSpend' : 'cleanSpend'}
                  stroke={trendMode === 'leakage' ? '#FF2D55' : '#10B981'}
                  strokeWidth={2}
                  fill={
                    trendMode === 'leakage'
                      ? 'url(#trend-vampire-grad)'
                      : 'url(#trend-clean-grad)'
                  }
                  isAnimationActive={!reducedMotion}
                  animationDuration={850}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Row: Category Donut + Upcoming Renewals + Vampire Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Category Donut */}
        <Card className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Spend by Category</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Hover or click a category below to isolate its share
              </p>
            </div>
            {pinnedCategory && (
              <button
                type="button"
                onClick={() => setPinnedCategory(null)}
                className="text-xs text-[#22D3EE] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                Clear filter
              </button>
            )}
          </div>

          {categories.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No active category spend yet.
            </p>
          ) : (
            <>
              <div className="relative h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="displayValue"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                      isAnimationActive={!reducedMotion}
                      label={({ name, percent }) =>
                        (percent ?? 0) >= 0.06
                          ? `${name} ${Math.round((percent ?? 0) * 100)}%`
                          : ''
                      }
                      labelLine={false}
                      onMouseEnter={(_data, index) => {
                        const cat = categories[index]?.category;
                        if (cat) setHoveredCategory(cat);
                      }}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={(_data, index) => {
                        const cat = categories[index]?.category;
                        if (cat) {
                          setPinnedCategory((prev) => (prev === cat ? null : cat));
                        }
                      }}
                    >
                      {categories.map((entry) => {
                        const dimmed =
                          activeCategory !== null &&
                          activeCategory !== entry.category;
                        return (
                          <Cell
                            key={entry.category}
                            fill={entry.color}
                            fillOpacity={dimmed ? 0.22 : 0.95}
                            stroke="rgba(7,10,20,0.9)"
                            strokeWidth={2}
                            className="cursor-pointer"
                          />
                        );
                      })}
                    </Pie>
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const item = payload[0]?.payload as {
                          category: string;
                          amount: number;
                          count: number;
                        };
                        return (
                          <div className="glass-raised rounded-xl px-3 py-2 text-xs shadow-xl">
                            <p className="font-semibold text-white">{item.category}</p>
                            <p className="font-mono tabular-nums text-slate-300 mt-0.5">
                              {formatCurrency(item.amount, currency)}/mo · {item.count} plan
                              {item.count === 1 ? '' : 's'}
                            </p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Total */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-slate-400">
                    {activeCategory ?? 'Monthly'}
                  </span>
                  <span className="font-mono tabular-nums text-sm font-bold text-white">
                    {formatCurrency(
                      activeCategory
                        ? categories.find((c) => c.category === activeCategory)?.amount ??
                            metrics.monthlySpend
                        : metrics.monthlySpend,
                      currency
                    )}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.08]">
                {categories.map((cat) => {
                  const isPinned = pinnedCategory === cat.category;
                  return (
                    <button
                      key={cat.category}
                      type="button"
                      onMouseEnter={() => setHoveredCategory(cat.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() =>
                        setPinnedCategory((prev) =>
                          prev === cat.category ? null : cat.category
                        )
                      }
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-all cursor-pointer border ${
                        isPinned
                          ? 'border-[#7C3AED]/50 bg-[#7C3AED]/15 opacity-100'
                          : activeCategory && activeCategory !== cat.category
                            ? 'border-transparent opacity-40'
                            : 'border-transparent opacity-100 bg-white/[0.03]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="truncate text-slate-200">{cat.category}</span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-400 shrink-0">
                        {formatCurrency(cat.amount, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </Card>

        {/* Upcoming Renewals (Next 30d) */}
        <Card className="lg:col-span-3 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-white">Upcoming (30d)</h2>
            <span className="font-mono tabular-nums text-xs text-slate-400">
              {upcomingRenewals.length} due
            </span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[21rem] pr-1">
            {upcomingRenewals.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">
                No renewals scheduled in the next 30 days.
              </p>
            ) : (
              upcomingRenewals.map((sub) => {
                const daysLeft = daysUntil(sub.nextBillingDate);
                const trialEndingSoon =
                  sub.status === 'trial' &&
                  typeof sub.trialEndsInDays === 'number' &&
                  sub.trialEndsInDays <= 3;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => onReviewSubscription(sub)}
                    className="w-full text-left rounded-xl bg-[#0B1020]/70 hover:bg-[#121A33] border border-white/[0.07] hover:border-white/15 p-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {sub.name}
                      </span>
                      <span className="font-mono tabular-nums text-xs font-semibold text-slate-200 shrink-0">
                        {formatCurrency(sub.cost, currency)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">
                        {formatShortDate(sub.nextBillingDate)} ·{' '}
                        {daysLeft === 0 ? 'Today' : `${daysLeft}d`}
                      </span>
                      {trialEndingSoon && (
                        <Badge variant="amber" size="sm">
                          Trial {sub.trialEndsInDays}d left
                        </Badge>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Vampire Alerts Panel */}
        <Card className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#FF2D55]" />
              <h2 className="text-base font-semibold text-white">Vampire Alerts</h2>
            </div>
            <Badge variant="crimson" className="font-mono tabular-nums">
              {vampireAlerts.length} active
            </Badge>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[21rem] pr-1">
            {vampireAlerts.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs text-slate-400">
                  No flagged vampires right now. Run a scan to check for hidden charges.
                </p>
                <Button size="sm" variant="outline" onClick={onOpenScan}>
                  Run Vampire Scan
                </Button>
              </div>
            ) : (
              vampireAlerts.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl bg-[#FF2D55]/[0.07] border border-[#FF2D55]/25 p-3.5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {sub.category} ·{' '}
                        <span className="font-mono tabular-nums text-[#FF6B86]">
                          {formatCurrency(
                            getMonthlyCostINR(sub.cost, sub.billingCycle),
                            currency
                          )}
                          /mo
                        </span>
                      </p>
                    </div>
                    <AlertTriangle className="h-4 w-4 text-[#FF6B86] shrink-0" />
                  </div>

                  <ul className="space-y-1 text-xs text-slate-300">
                    {sub.vampireReasons.map((reason) => (
                      <li key={reason}>· {reason}</li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onReviewSubscription(sub)}
                    >
                      Review
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      leftIcon={<Skull className="h-3.5 w-3.5" />}
                      onClick={() => onSlaySubscription(sub)}
                    >
                      Slay
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
