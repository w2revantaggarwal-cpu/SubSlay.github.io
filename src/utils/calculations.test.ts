import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateVampire,
  getMonthlyCostINR,
  getYearlyCostINR,
} from './vampire';
import {
  buildCategoryBreakdown,
  buildSixMonthTrend,
  calculateDashboardMetrics,
  calculateSavingsSummary,
} from './calculations';
import { convertFromINR, convertToINR, formatCurrency } from './currency';
import { createSeedSavings, createSeedSubscriptions } from '../data/seed';

test('billing cycle normalization converts monthly, yearly, and weekly accurately', () => {
  assert.equal(getMonthlyCostINR(500, 'monthly'), 500);
  assert.equal(getMonthlyCostINR(1200, 'yearly'), 100);
  assert.equal(Math.round(getMonthlyCostINR(100, 'weekly')), 433);
  assert.equal(getYearlyCostINR(500, 'monthly'), 6000);
  assert.equal(getYearlyCostINR(1200, 'yearly'), 1200);
});

test('evaluateVampire flags inactivity, price hikes, and expiring low-use trials', () => {
  const idle = evaluateVampire({
    cost: 499,
    billingCycle: 'monthly',
    status: 'active',
    lastUsedDays: 35,
  });
  assert.equal(idle.isVampire, true);
  assert.match(idle.vampireReasons[0], /Unused for 35 days/);

  const hiked = evaluateVampire({
    cost: 499,
    billingCycle: 'monthly',
    status: 'active',
    lastUsedDays: 2,
    priceIncreasedRecently: true,
  });
  assert.equal(hiked.isVampire, true);
  assert.ok(hiked.vampireReasons.includes('Recent price hike detected'));

  const paused = evaluateVampire({
    cost: 1500,
    billingCycle: 'monthly',
    status: 'paused',
    lastUsedDays: 60,
    priceIncreasedRecently: true,
  });
  assert.equal(paused.isVampire, false);
  assert.equal(paused.vampireReasons.length, 0);
});

test('calculateDashboardMetrics guards zero totals and computes vampire score in [0, 100]', () => {
  const emptyMetrics = calculateDashboardMetrics([], []);
  assert.equal(emptyMetrics.vampireScore, 0);
  assert.equal(emptyMetrics.monthlySpend, 0);
  assert.equal(emptyMetrics.activeCount, 0);

  const subs = createSeedSubscriptions();
  const savings = createSeedSavings();
  const metrics = calculateDashboardMetrics(subs, savings);

  assert.ok(metrics.monthlySpend > 0);
  assert.equal(metrics.annualSpend, metrics.monthlySpend * 12);
  assert.ok(metrics.vampireScore >= 0 && metrics.vampireScore <= 100);
  assert.equal(metrics.totalSavedAllTime, 4788);
});

test('buildSixMonthTrend and buildCategoryBreakdown return deterministic series', () => {
  const subs = createSeedSubscriptions();
  const trend = buildSixMonthTrend(subs);
  assert.equal(trend.length, 6);
  assert.ok(trend[5].spend >= trend[0].spend);

  const categories = buildCategoryBreakdown(subs);
  assert.ok(categories.length > 0);
  for (let i = 1; i < categories.length; i++) {
    assert.ok(categories[i - 1].amount >= categories[i].amount);
  }
});

test('calculateSavingsSummary sums all-time and potential vampire savings', () => {
  const subs = createSeedSubscriptions();
  const savings = createSeedSavings();
  const summary = calculateSavingsSummary(subs, savings);
  assert.equal(summary.allTime, 4788);
  assert.ok(summary.potentialMonthly > 0);
  assert.equal(summary.potentialYearly, summary.potentialMonthly * 12);
});

test('currency conversion round-trips cleanly and formats symbols', () => {
  const usd = convertFromINR(1000, 'USD');
  assert.equal(usd, 12);
  assert.equal(Math.round(convertToINR(usd, 'USD')), 1000);
  assert.match(formatCurrency(649, 'INR'), /₹/);
  assert.match(formatCurrency(1000, 'USD'), /\$/);
  assert.match(formatCurrency(1000, 'EUR'), /€/);
});
