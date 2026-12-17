import { format, isSameMonth, isSameYear, parseISO, subMonths } from 'date-fns';
import type { SavingsRecord, Subscription, SubscriptionCategory } from '@/src/types/subscription';
import { getMonthlyCostINR, getYearlyCostINR } from './vampire';
import { isWithinNextDays } from './dates';

export const CATEGORY_COLORS: Record<SubscriptionCategory, string> = {
  Streaming: '#FF453A',
  Productivity: '#3B6EFF',
  Fitness: '#10D48E',
  Gaming: '#38BDF8',
  Education: '#F59E0B',
  Design: '#F472B6',
  Music: '#38BDF8',
  Cloud: '#85A6FF',
  News: '#FB7185',
};

export interface DashboardMetrics {
  monthlySpend: number;
  annualSpend: number;
  vampireDrainMonthly: number;
  totalSavedAllTime: number;
  activeCount: number;
  vampireCount: number;
  upcoming30dCount: number;
  upcoming30dTotal: number;
  vampireScore: number;
}

export function calculateDashboardMetrics(
  subscriptions: Subscription[],
  savingsHistory: SavingsRecord[]
): DashboardMetrics {
  const billable = subscriptions.filter(
    (s) => s.status === 'active' || s.status === 'trial'
  );

  const monthlySpend = billable.reduce(
    (sum, s) => sum + getMonthlyCostINR(s.cost, s.billingCycle),
    0
  );

  const annualSpend = billable.reduce(
    (sum, s) => sum + getYearlyCostINR(s.cost, s.billingCycle),
    0
  );

  const vampires = billable.filter((s) => s.isVampire);
  const vampireDrainMonthly = vampires.reduce(
    (sum, s) => sum + getMonthlyCostINR(s.cost, s.billingCycle),
    0
  );

  const upcoming = billable.filter((s) => isWithinNextDays(s.nextBillingDate, 30));
  const upcoming30dTotal = upcoming.reduce((sum, s) => sum + s.cost, 0);

  const totalSavedAllTime = savingsHistory.reduce(
    (sum, r) => sum + r.yearlySavings,
    0
  );

  // Vampire score clamped 0-100 with zero-total guard
  let vampireScore = 0;
  if (monthlySpend > 0 && billable.length > 0) {
    const spendRatio = (vampireDrainMonthly / monthlySpend) * 70;
    const countRatio = (vampires.length / billable.length) * 30;
    vampireScore = Math.max(0, Math.min(100, Math.round(spendRatio + countRatio)));
  }

  return {
    monthlySpend,
    annualSpend,
    vampireDrainMonthly,
    totalSavedAllTime,
    activeCount: billable.length,
    vampireCount: vampires.length,
    upcoming30dCount: upcoming.length,
    upcoming30dTotal,
    vampireScore,
  };
}

export interface MonthlyTrendPoint {
  month: string;
  spend: number;
  vampireSpend: number;
}

export function buildSixMonthTrend(subscriptions: Subscription[]): MonthlyTrendPoint[] {
  const billable = subscriptions.filter(
    (s) => s.status === 'active' || s.status === 'trial'
  );
  const currentMonthly = billable.reduce(
    (sum, s) => sum + getMonthlyCostINR(s.cost, s.billingCycle),
    0
  );
  const currentVampire = billable
    .filter((s) => s.isVampire)
    .reduce((sum, s) => sum + getMonthlyCostINR(s.cost, s.billingCycle), 0);

  // Deterministic historical multipliers reflecting natural growth/creep
  const factors = [0.78, 0.84, 0.88, 0.93, 0.97, 1];
  const vampireFactors = [0.55, 0.65, 0.76, 0.86, 0.94, 1];
  const now = new Date();

  return factors.map((factor, index) => {
    const date = subMonths(now, 5 - index);
    return {
      month: format(date, 'MMM'),
      spend: Math.round(currentMonthly * factor),
      vampireSpend: Math.round(currentVampire * vampireFactors[index]),
    };
  });
}

export interface CategoryBreakdownItem {
  category: SubscriptionCategory;
  amount: number;
  color: string;
  count: number;
}

export function buildCategoryBreakdown(subscriptions: Subscription[]): CategoryBreakdownItem[] {
  const billable = subscriptions.filter(
    (s) => s.status === 'active' || s.status === 'trial'
  );

  const map = new Map<SubscriptionCategory, { amount: number; count: number }>();

  for (const sub of billable) {
    const monthly = getMonthlyCostINR(sub.cost, sub.billingCycle);
    const existing = map.get(sub.category);
    if (existing) {
      existing.amount += monthly;
      existing.count += 1;
    } else {
      map.set(sub.category, { amount: monthly, count: 1 });
    }
  }

  return Array.from(map.entries())
    .map(([category, info]) => ({
      category,
      amount: Math.round(info.amount),
      count: info.count,
      color: CATEGORY_COLORS[category] ?? '#3B6EFF',
    }))
    .sort((a, b) => b.amount - a.amount);
}

export interface SavingsSummary {
  thisMonth: number;
  thisYear: number;
  allTime: number;
  potentialMonthly: number;
  potentialYearly: number;
}

export function calculateSavingsSummary(
  subscriptions: Subscription[],
  savingsHistory: SavingsRecord[]
): SavingsSummary {
  const now = new Date();

  const thisMonth = savingsHistory
    .filter((r) => isSameMonth(parseISO(r.slainAt), now))
    .reduce((sum, r) => sum + r.monthlySavings, 0);

  const thisYear = savingsHistory
    .filter((r) => isSameYear(parseISO(r.slainAt), now))
    .reduce((sum, r) => sum + r.yearlySavings, 0);

  const allTime = savingsHistory.reduce((sum, r) => sum + r.yearlySavings, 0);

  const potentialMonthly = subscriptions
    .filter((s) => (s.status === 'active' || s.status === 'trial') && s.isVampire)
    .reduce((sum, s) => sum + getMonthlyCostINR(s.cost, s.billingCycle), 0);

  return {
    thisMonth,
    thisYear,
    allTime,
    potentialMonthly,
    potentialYearly: potentialMonthly * 12,
  };
}
