import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { z } from 'zod';
import type {
  SavedView,
  SavingsRecord,
  Settings,
  Subscription,
  SubscriptionFilter,
  SubscriptionSort,
} from '@/src/types/subscription';
import {
  createDiscoveredScanSubscriptions,
  createSeedSavedViews,
  createSeedSavings,
  createSeedSettings,
  createSeedSubscriptions,
} from '@/src/data/seed';
import { evaluateVampire, getMonthlyCostINR, getYearlyCostINR } from '@/src/utils/vampire';
import { CATEGORY_COLORS } from '@/src/utils/calculations';

const subscriptionSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.enum([
    'Streaming',
    'Music',
    'Fitness',
    'Productivity',
    'Gaming',
    'Design',
    'Education',
    'Cloud',
    'News',
  ]),
  cost: z.number().nonnegative(),
  billingCycle: z.enum(['monthly', 'yearly', 'weekly']),
  nextBillingDate: z.string(),
  status: z.enum(['active', 'trial', 'paused', 'cancelled']),
  lastUsedDays: z.number().nonnegative(),
  trialEndsInDays: z.number().optional(),
  notes: z.string().optional(),
  isVampire: z.boolean(),
  vampireReasons: z.array(z.string()),
  color: z.string(),
  order: z.number(),
  createdAt: z.string(),
  cancelledAt: z.string().optional(),
  monthlySavings: z.number().optional(),
  yearlySavings: z.number().optional(),
  priceIncreasedRecently: z.boolean().optional(),
  discoveredByScan: z.boolean().optional(),
  priceHistory: z.array(z.number()).optional(),
});

const settingsSchema = z.object({
  currency: z.enum(['INR', 'USD', 'EUR']),
  userName: z.string().min(1),
  notifications: z.object({
    renewalAlerts: z.boolean(),
    vampireAlerts: z.boolean(),
    trialEndingAlerts: z.boolean(),
    weeklyDigest: z.boolean(),
  }),
});

const savingsRecordSchema = z.object({
  id: z.string(),
  subscriptionId: z.string(),
  subscriptionName: z.string(),
  category: subscriptionSchema.shape.category,
  color: z.string(),
  monthlySavings: z.number().nonnegative(),
  yearlySavings: z.number().nonnegative(),
  reason: z.string(),
  slainAt: z.string(),
});

const savedViewSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  search: z.string(),
  statusFilter: z.enum(['all', 'active', 'vampire', 'trial', 'paused', 'cancelled']),
  sortBy: z.enum(['custom', 'nextBilling', 'priceDesc', 'priceAsc', 'nameAsc']),
  isDefault: z.boolean().optional(),
});

const persistedEnvelopeSchema = z.object({
  state: z.object({
    subscriptions: z.array(subscriptionSchema),
    savingsHistory: z.array(savingsRecordSchema),
    savedViews: z.array(savedViewSchema),
    settings: settingsSchema,
    hasScannedForVampires: z.boolean(),
  }),
  version: z.number().optional(),
});

const safeValidatedStorage: StateStorage = {
  getItem: (name) => {
    try {
      const raw = window.localStorage.getItem(name);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const checked = persistedEnvelopeSchema.safeParse(parsed);
      if (!checked.success) {
        // Silent seed fallback on corrupt or outdated localStorage
        return null;
      }
      return raw;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Ignore quota errors cleanly
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

export type NewSubscriptionPayload = {
  name: string;
  category: Subscription['category'];
  cost: number;
  billingCycle: Subscription['billingCycle'];
  nextBillingDate: string;
  status: Subscription['status'];
  lastUsedDays: number;
  trialEndsInDays?: number;
  notes?: string;
  priceIncreasedRecently?: boolean;
};

export interface UndoSnapshot {
  subscriptions: Subscription[];
  savingsHistory: SavingsRecord[];
}

export interface SubSlayerStoreState {
  subscriptions: Subscription[];
  savingsHistory: SavingsRecord[];
  savedViews: SavedView[];
  settings: Settings;
  hasScannedForVampires: boolean;

  addSubscription: (payload: NewSubscriptionPayload) => Subscription;
  updateSubscription: (id: string, patch: Partial<NewSubscriptionPayload>) => Subscription | null;
  deleteSubscription: (id: string) => UndoSnapshot | null;
  reorderSubscriptions: (orderedIds: string[]) => void;

  pauseSubscription: (id: string) => UndoSnapshot | null;
  resumeSubscription: (id: string) => UndoSnapshot | null;
  slaySubscription: (id: string, reason: string) => UndoSnapshot | null;
  restoreSlainSubscription: (id: string) => void;
  restoreSnapshot: (snapshot: UndoSnapshot) => void;

  bulkPause: (ids: string[]) => UndoSnapshot;
  bulkResume: (ids: string[]) => UndoSnapshot;
  bulkDelete: (ids: string[]) => UndoSnapshot;
  bulkSlay: (ids: string[], reason?: string) => UndoSnapshot;

  runVampireScan: () => Subscription[];

  saveView: (view: {
    name: string;
    search: string;
    statusFilter: SubscriptionFilter;
    sortBy: SubscriptionSort;
  }) => SavedView;
  deleteView: (id: string) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  resetAllData: () => void;
}

function getInitialData() {
  return {
    subscriptions: createSeedSubscriptions(),
    savingsHistory: createSeedSavings(),
    savedViews: createSeedSavedViews(),
    settings: createSeedSettings(),
    hasScannedForVampires: false,
  };
}

export const useSubSlayerStore = create<SubSlayerStoreState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      addSubscription: (payload) => {
        const current = get().subscriptions;
        const maxOrder = current.reduce((max, s) => Math.max(max, s.order), -1);
        const evaluation = evaluateVampire({
          cost: payload.cost,
          billingCycle: payload.billingCycle,
          status: payload.status,
          lastUsedDays: payload.lastUsedDays,
          trialEndsInDays: payload.trialEndsInDays,
          priceIncreasedRecently: payload.priceIncreasedRecently,
        });

        const created: Subscription = {
          id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: payload.name.trim(),
          category: payload.category,
          cost: payload.cost,
          billingCycle: payload.billingCycle,
          nextBillingDate: payload.nextBillingDate,
          status: payload.status,
          lastUsedDays: payload.lastUsedDays,
          trialEndsInDays:
            payload.status === 'trial' ? payload.trialEndsInDays ?? 7 : undefined,
          notes: payload.notes?.trim() || undefined,
          priceIncreasedRecently: payload.priceIncreasedRecently,
          isVampire: evaluation.isVampire,
          vampireReasons: evaluation.vampireReasons,
          color: CATEGORY_COLORS[payload.category],
          order: maxOrder + 1,
          createdAt: new Date().toISOString(),
          priceHistory: [payload.cost, payload.cost],
        };

        set({ subscriptions: [...current, created] });
        return created;
      },

      updateSubscription: (id, patch) => {
        let updatedSub: Subscription | null = null;
        set((state) => ({
          subscriptions: state.subscriptions.map((sub) => {
            if (sub.id !== id) return sub;
            const merged = {
              ...sub,
              ...patch,
              name: patch.name !== undefined ? patch.name.trim() : sub.name,
              color: patch.category ? CATEGORY_COLORS[patch.category] : sub.color,
            };
            const evaluation = evaluateVampire(merged);
            const nextHistory =
              patch.cost !== undefined && patch.cost !== sub.cost
                ? [...(sub.priceHistory ?? [sub.cost]), patch.cost].slice(-6)
                : sub.priceHistory;

            updatedSub = {
              ...merged,
              isVampire: evaluation.isVampire,
              vampireReasons: evaluation.vampireReasons,
              priceHistory: nextHistory,
            };
            return updatedSub;
          }),
        }));
        return updatedSub;
      },

      deleteSubscription: (id) => {
        const state = get();
        if (!state.subscriptions.some((s) => s.id === id)) return null;
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.filter((s) => s.id !== id),
        });
        return snapshot;
      },

      reorderSubscriptions: (orderedIds) => {
        set((state) => {
          const orderMap = new Map<string, number>();
          orderedIds.forEach((id, idx) => orderMap.set(id, idx));

          const remainingStart = orderedIds.length;
          let fallbackIdx = 0;

          const updated = state.subscriptions.map((sub) => {
            const explicitOrder = orderMap.get(sub.id);
            if (explicitOrder !== undefined) {
              return { ...sub, order: explicitOrder };
            }
            const nextOrder = remainingStart + fallbackIdx;
            fallbackIdx += 1;
            return { ...sub, order: nextOrder };
          });

          updated.sort((a, b) => a.order - b.order);
          return { subscriptions: updated };
        });
      },

      pauseSubscription: (id) => {
        const state = get();
        if (!state.subscriptions.some((s) => s.id === id)) return null;
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.map((sub) =>
            sub.id === id
              ? { ...sub, status: 'paused', isVampire: false, vampireReasons: [] }
              : sub
          ),
        });
        return snapshot;
      },

      resumeSubscription: (id) => {
        const state = get();
        if (!state.subscriptions.some((s) => s.id === id)) return null;
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.map((sub) => {
            if (sub.id !== id) return sub;
            const evalResult = evaluateVampire({ ...sub, status: 'active' });
            return {
              ...sub,
              status: 'active',
              isVampire: evalResult.isVampire,
              vampireReasons: evalResult.vampireReasons,
            };
          }),
        });
        return snapshot;
      },

      slaySubscription: (id, reason) => {
        const state = get();
        const target = state.subscriptions.find((s) => s.id === id);
        if (!target) return null;

        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };

        const monthlySavings = Math.round(getMonthlyCostINR(target.cost, target.billingCycle));
        const yearlySavings = Math.round(getYearlyCostINR(target.cost, target.billingCycle));
        const now = new Date().toISOString();

        const record: SavingsRecord = {
          id: `sav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          subscriptionId: target.id,
          subscriptionName: target.name,
          category: target.category,
          color: target.color,
          monthlySavings,
          yearlySavings,
          reason,
          slainAt: now,
        };

        set({
          subscriptions: state.subscriptions.map((sub) =>
            sub.id === id
              ? {
                  ...sub,
                  status: 'cancelled',
                  isVampire: false,
                  vampireReasons: [],
                  cancelledAt: now,
                  monthlySavings,
                  yearlySavings,
                }
              : sub
          ),
          savingsHistory: [
            record,
            ...state.savingsHistory.filter((r) => r.subscriptionId !== id),
          ],
        });

        return snapshot;
      },

      restoreSlainSubscription: (id) => {
        set((state) => ({
          subscriptions: state.subscriptions.map((sub) => {
            if (sub.id !== id) return sub;
            const evalResult = evaluateVampire({ ...sub, status: 'active' });
            return {
              ...sub,
              status: 'active',
              cancelledAt: undefined,
              monthlySavings: undefined,
              yearlySavings: undefined,
              isVampire: evalResult.isVampire,
              vampireReasons: evalResult.vampireReasons,
            };
          }),
          savingsHistory: state.savingsHistory.filter(
            (r) => r.subscriptionId !== id
          ),
        }));
      },

      restoreSnapshot: (snapshot) => {
        set({
          subscriptions: snapshot.subscriptions,
          savingsHistory: snapshot.savingsHistory,
        });
      },

      bulkPause: (ids) => {
        const state = get();
        const idSet = new Set(ids);
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.map((sub) =>
            idSet.has(sub.id)
              ? { ...sub, status: 'paused', isVampire: false, vampireReasons: [] }
              : sub
          ),
        });
        return snapshot;
      },

      bulkResume: (ids) => {
        const state = get();
        const idSet = new Set(ids);
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.map((sub) => {
            if (!idSet.has(sub.id)) return sub;
            const evalResult = evaluateVampire({ ...sub, status: 'active' });
            return {
              ...sub,
              status: 'active',
              cancelledAt: undefined,
              monthlySavings: undefined,
              yearlySavings: undefined,
              isVampire: evalResult.isVampire,
              vampireReasons: evalResult.vampireReasons,
            };
          }),
          savingsHistory: state.savingsHistory.filter(
            (r) => !idSet.has(r.subscriptionId)
          ),
        });
        return snapshot;
      },

      bulkDelete: (ids) => {
        const state = get();
        const idSet = new Set(ids);
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        set({
          subscriptions: state.subscriptions.filter((sub) => !idSet.has(sub.id)),
        });
        return snapshot;
      },

      bulkSlay: (ids, reason = 'Bulk vampire cleanup') => {
        const state = get();
        const idSet = new Set(ids);
        const snapshot: UndoSnapshot = {
          subscriptions: state.subscriptions,
          savingsHistory: state.savingsHistory,
        };
        const now = new Date().toISOString();
        const newRecords: SavingsRecord[] = [];

        const updatedSubs = state.subscriptions.map((sub) => {
          if (!idSet.has(sub.id) || sub.status === 'cancelled') return sub;
          const monthlySavings = Math.round(getMonthlyCostINR(sub.cost, sub.billingCycle));
          const yearlySavings = Math.round(getYearlyCostINR(sub.cost, sub.billingCycle));
          newRecords.push({
            id: `sav-${Date.now()}-${sub.id}`,
            subscriptionId: sub.id,
            subscriptionName: sub.name,
            category: sub.category,
            color: sub.color,
            monthlySavings,
            yearlySavings,
            reason,
            slainAt: now,
          });
          return {
            ...sub,
            status: 'cancelled' as const,
            isVampire: false,
            vampireReasons: [],
            cancelledAt: now,
            monthlySavings,
            yearlySavings,
          };
        });

        set({
          subscriptions: updatedSubs,
          savingsHistory: [
            ...newRecords,
            ...state.savingsHistory.filter((r) => !idSet.has(r.subscriptionId)),
          ],
        });
        return snapshot;
      },

      runVampireScan: () => {
        const state = get();
        if (state.hasScannedForVampires) {
          return [];
        }
        const maxOrder = state.subscriptions.reduce(
          (max, s) => Math.max(max, s.order),
          -1
        );
        const discovered = createDiscoveredScanSubscriptions(maxOrder + 1);
        set({
          subscriptions: [...state.subscriptions, ...discovered],
          hasScannedForVampires: true,
        });
        return discovered;
      },

      saveView: (view) => {
        const created: SavedView = {
          id: `view-${Date.now()}`,
          name: view.name.trim(),
          search: view.search,
          statusFilter: view.statusFilter,
          sortBy: view.sortBy,
        };
        set((state) => ({ savedViews: [...state.savedViews, created] }));
        return created;
      },

      deleteView: (id) => {
        set((state) => ({
          savedViews: state.savedViews.filter((v) => v.id !== id),
        }));
      },

      updateSettings: (patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...patch,
            notifications: patch.notifications
              ? { ...state.settings.notifications, ...patch.notifications }
              : state.settings.notifications,
          },
        }));
      },

      resetAllData: () => {
        set(getInitialData());
      },
    }),
    {
      name: 'subslayer-store-v1',
      storage: createJSONStorage(() => safeValidatedStorage),
      partialize: (state) => ({
        subscriptions: state.subscriptions,
        savingsHistory: state.savingsHistory,
        savedViews: state.savedViews,
        settings: state.settings,
        hasScannedForVampires: state.hasScannedForVampires,
      }),
    }
  )
);
