import React from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Award,
  Calendar,
  Flame,
  PartyPopper,
  PiggyBank,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useReducedMotion } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { calculateSavingsSummary } from '@/src/utils/calculations';
import { formatBillingDate } from '@/src/utils/dates';
import { showAppToast } from '@/src/utils/toast';
import { EASINGS } from '@/src/lib/motion';
import { Badge, Button, Card, EmptyState, StatCard } from '@/src/components/ui';

interface SavingsPageProps {
  onGoToSubscriptions: () => void;
}

export const SavingsPage: React.FC<SavingsPageProps> = ({ onGoToSubscriptions }) => {
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const savingsHistory = useSubSlayerStore((s) => s.savingsHistory);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const restoreSlainSubscription = useSubSlayerStore((s) => s.restoreSlainSubscription);
  const reducedMotion = useReducedMotion();

  const summary = calculateSavingsSummary(subscriptions, savingsHistory);

  // Slayer Rank Milestones (in INR)
  const rankInfo = (() => {
    const saved = summary.allTime;
    if (saved >= 30000) {
      return { rank: 'Master Slayer', nextTarget: 30000, pct: 100 };
    }
    if (saved >= 15000) {
      return {
        rank: 'Spend Warden',
        nextTarget: 30000,
        pct: Math.round(((saved - 15000) / 15000) * 100),
      };
    }
    if (saved >= 5000) {
      return {
        rank: 'Vampire Hunter',
        nextTarget: 15000,
        pct: Math.round(((saved - 5000) / 10000) * 100),
      };
    }
    return {
      rank: 'Novice Slayer',
      nextTarget: 5000,
      pct: Math.min(100, Math.round((saved / 5000) * 100)),
    };
  })();

  // Computed insights
  const topCategory = (() => {
    const byCat = new Map<string, number>();
    for (const r of savingsHistory) {
      byCat.set(r.category, (byCat.get(r.category) ?? 0) + r.yearlySavings);
    }
    let best: { cat: string; total: number } | null = null;
    for (const [cat, total] of byCat.entries()) {
      if (!best || total > best.total) best = { cat, total };
    }
    return best;
  })();

  const avgMonthlySaved =
    savingsHistory.length > 0
      ? savingsHistory.reduce((sum, r) => sum + r.monthlySavings, 0) /
        savingsHistory.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Architectural Section Band */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#10D48E] whitespace-nowrap">
          03 · Reclaimed Ledger
        </span>
        <div className="flex-1 h-px bg-white/15" />
        <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400 whitespace-nowrap">
          Slayer Impact Record
        </span>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Saved This Month"
          value={summary.thisMonth}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(inr) => formatCurrency(inr, currency)}
          sublabel="Monthly recurring freed"
          icon={<Calendar className="h-4 w-4" />}
          tone="emerald"
        />

        <StatCard
          label="Saved This Year"
          value={summary.thisYear}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(inr) => formatCurrency(inr, currency)}
          sublabel="Annualized current-year impact"
          icon={<TrendingUp className="h-4 w-4" />}
          tone="cyan"
        />

        <StatCard
          label="All-Time Saved"
          value={summary.allTime}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(inr) => formatCurrency(inr, currency)}
          sublabel={`${savingsHistory.length} slain total`}
          icon={<PiggyBank className="h-4 w-4" />}
          tone="violet"
        />

        <StatCard
          label="Potential Additional Savings"
          value={summary.potentialYearly}
          decimals={currency === 'INR' ? 0 : 2}
          formatter={(inr) => formatCurrency(inr, currency)}
          sublabel={`${formatCurrency(summary.potentialMonthly, currency)}/mo still flagged`}
          icon={<Flame className="h-4 w-4" />}
          tone="crimson"
        />
      </div>

      {/* Interactive Slayer Milestone Progress */}
      <Card interactive className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative z-10 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#3CE5A7]" />
              <span className="text-sm font-bold text-[#F4F3EE]">
                Slayer Rank: <span className="text-[#3CE5A7]">{rankInfo.rank}</span>
              </span>
            </div>
            <span className="font-mono tabular-nums text-xs text-zinc-300">
              {formatCurrency(summary.allTime, currency)} /{' '}
              {formatCurrency(rankInfo.nextTarget, currency)}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-none bg-white/[0.08] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(4, rankInfo.pct)}%` }}
              transition={{ duration: reducedMotion ? 0 : 0.7, ease: EASINGS.decelerate }}
              className="h-full rounded-none bg-gradient-to-r from-[#1E5BFF] via-[#38BDF8] to-[#10D48E]"
            />
          </div>
        </div>

        {summary.allTime > 0 && (
          <Button
            size="sm"
            variant="emerald"
            leftIcon={<PartyPopper className="h-3.5 w-3.5" />}
            onClick={() => {
              if (!reducedMotion) {
                confetti({
                  particleCount: 55,
                  spread: 70,
                  origin: { y: 0.6 },
                  colors: ['#10D48E', '#38BDF8', '#1E5BFF'],
                });
              }
              showAppToast(
                `${formatCurrency(summary.allTime, currency)}/yr reclaimed!`,
                'success'
              );
            }}
            className="relative z-10 shrink-0"
          >
            Celebrate
          </Button>
        )}
      </Card>

      {/* Empty State vs Slain List + Computed Insights */}
      {savingsHistory.length === 0 ? (
        <EmptyState
          pulseAction
          illustration={
            <svg
              width="88"
              height="88"
              viewBox="0 0 88 88"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="44" cy="44" r="40" fill="rgba(16, 185, 129, 0.1)" stroke="rgba(16, 185, 129, 0.35)" strokeWidth="1.5" />
              <path
                d="M28 46L39 57L60 33"
                stroke="#3CE5A7"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          title="No slain subscriptions yet"
          description="Every vampire subscription you cancel appears here with annualized savings and instant one-click restoration."
          actionLabel="Inspect Flagged Subscriptions"
          onAction={onGoToSubscriptions}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#F4F3EE]">Slain Subscriptions</h2>
              <Badge variant="emerald" className="font-mono tabular-nums">
                {savingsHistory.length} cancelled
              </Badge>
            </div>

            <div className="space-y-3">
              {savingsHistory.map((record) => (
                <div
                  key={record.id}
                  className="rounded-none bg-[#08090B] border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-none shrink-0"
                        style={{ backgroundColor: record.color }}
                      />
                      <span className="text-sm font-semibold text-[#F4F3EE] truncate">
                        {record.subscriptionName}
                      </span>
                      <Badge variant="neutral" size="sm">
                        {record.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {record.reason} · Slain {formatBillingDate(record.slainAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-right">
                      <p className="font-mono tabular-nums text-sm font-bold text-[#3CE5A7]">
                        +{formatCurrency(record.yearlySavings, currency)}/yr
                      </p>
                      <p className="font-mono tabular-nums text-xs text-zinc-400">
                        {formatCurrency(record.monthlySavings, currency)}/mo
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                      onClick={() => {
                        restoreSlainSubscription(record.subscriptionId);
                        showAppToast(
                          `Restored ${record.subscriptionName} & removed savings record`,
                          'info'
                        );
                      }}
                    >
                      Restore
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#8BAEFF]" />
              <h2 className="text-base font-bold text-[#F4F3EE]">Computed Insights</h2>
            </div>

            <div className="space-y-3">
              <div className="rounded-none bg-[#08090B] border border-white/15 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  Top Saved Category
                </p>
                <p className="mt-1 text-sm font-bold text-[#F4F3EE]">
                  {topCategory ? topCategory.cat : '—'}
                </p>
                {topCategory && (
                  <p className="font-mono tabular-nums text-xs text-[#3CE5A7] mt-0.5">
                    {formatCurrency(topCategory.total, currency)}/yr recovered
                  </p>
                )}
              </div>

              <div className="rounded-none bg-[#08090B] border border-white/15 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                  Avg. Monthly Recovery per Slay
                </p>
                <p className="mt-1 font-[var(--ss-font-display)] tabular-nums text-lg font-extrabold text-[#F4F3EE]">
                  {formatCurrency(avgMonthlySaved, currency)}/mo
                </p>
              </div>

              <div className="rounded-none bg-[#10D48E]/10 border border-[#10D48E]/40 p-3.5 flex items-start gap-2.5">
                <Award className="h-4 w-4 text-[#3CE5A7] shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-200 leading-relaxed">
                  {summary.potentialYearly > 0
                    ? `Slaying your remaining flagged vampires unlocks another ${formatCurrency(summary.potentialYearly, currency)}/yr.`
                    : 'Every flagged vampire subscription has been eliminated.'}
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
