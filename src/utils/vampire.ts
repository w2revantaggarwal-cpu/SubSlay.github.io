import type { BillingCycle, SubscriptionStatus } from '@/src/types/subscription';

export interface VampireEvaluationInput {
  cost: number;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  lastUsedDays: number;
  trialEndsInDays?: number;
  priceIncreasedRecently?: boolean;
  discoveredByScan?: boolean;
}

export interface VampireEvaluationResult {
  isVampire: boolean;
  vampireReasons: string[];
}

export function getMonthlyCostINR(cost: number, billingCycle: BillingCycle): number {
  switch (billingCycle) {
    case 'yearly':
      return cost / 12;
    case 'weekly':
      return (cost * 52) / 12;
    case 'monthly':
    default:
      return cost;
  }
}

export function getYearlyCostINR(cost: number, billingCycle: BillingCycle): number {
  return getMonthlyCostINR(cost, billingCycle) * 12;
}

export function evaluateVampire(input: VampireEvaluationInput): VampireEvaluationResult {
  if (input.status === 'cancelled' || input.status === 'paused') {
    return { isVampire: false, vampireReasons: [] };
  }

  const reasons: string[] = [];
  const monthly = getMonthlyCostINR(input.cost, input.billingCycle);

  if (input.lastUsedDays >= 30) {
    reasons.push(`Unused for ${input.lastUsedDays} days`);
  }

  if (input.priceIncreasedRecently) {
    reasons.push('Recent price hike detected');
  }

  if (input.status === 'trial' && typeof input.trialEndsInDays === 'number' && input.trialEndsInDays <= 3 && input.lastUsedDays >= 7) {
    reasons.push(`Trial auto-renews in ${input.trialEndsInDays}d with low usage`);
  }

  if (monthly >= 1200 && input.lastUsedDays >= 21 && input.lastUsedDays < 30) {
    reasons.push('High monthly spend with infrequent activity');
  }

  if (input.discoveredByScan && reasons.length === 0) {
    reasons.push('Flagged as recurring background charge');
  }

  return {
    isVampire: reasons.length > 0,
    vampireReasons: reasons,
  };
}
