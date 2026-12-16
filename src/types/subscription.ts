export type BillingCycle = 'monthly' | 'yearly' | 'weekly';

export type SubscriptionStatus = 'active' | 'trial' | 'paused' | 'cancelled';

export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export type SubscriptionFilter =
  | 'all'
  | 'active'
  | 'vampire'
  | 'trial'
  | 'paused'
  | 'cancelled';

export type SubscriptionSort =
  | 'custom'
  | 'nextBilling'
  | 'priceDesc'
  | 'priceAsc'
  | 'nameAsc';

export type SubscriptionCategory =
  | 'Streaming'
  | 'Music'
  | 'Fitness'
  | 'Productivity'
  | 'Gaming'
  | 'Design'
  | 'Education'
  | 'Cloud'
  | 'News';

export interface Subscription {
  id: string;
  name: string;
  category: SubscriptionCategory;
  /** Canonical cost stored in INR */
  cost: number;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  status: SubscriptionStatus;
  lastUsedDays: number;
  trialEndsInDays?: number;
  notes?: string;
  isVampire: boolean;
  vampireReasons: string[];
  color: string;
  order: number;
  createdAt: string;
  cancelledAt?: string;
  monthlySavings?: number;
  yearlySavings?: number;
  priceIncreasedRecently?: boolean;
  discoveredByScan?: boolean;
  priceHistory?: number[];
}

export interface NotificationSettings {
  renewalAlerts: boolean;
  vampireAlerts: boolean;
  trialEndingAlerts: boolean;
  weeklyDigest: boolean;
}

export interface Settings {
  currency: CurrencyCode;
  notifications: NotificationSettings;
  userName: string;
}

export interface SavingsRecord {
  id: string;
  subscriptionId: string;
  subscriptionName: string;
  category: SubscriptionCategory;
  color: string;
  monthlySavings: number;
  yearlySavings: number;
  reason: string;
  slainAt: string;
}

export interface SavedView {
  id: string;
  name: string;
  search: string;
  statusFilter: SubscriptionFilter;
  sortBy: SubscriptionSort;
  isDefault?: boolean;
}
