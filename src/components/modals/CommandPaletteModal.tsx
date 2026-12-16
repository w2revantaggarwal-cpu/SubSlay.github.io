import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Globe,
  Layers,
  LayoutDashboard,
  PiggyBank,
  Plus,
  Radar,
  Search,
  Settings,
  Skull,
  Terminal,
} from 'lucide-react';
import type { CurrencyCode, Subscription } from '@/src/types/subscription';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { formatCurrency } from '@/src/utils/currency';
import { Badge, Modal } from '@/src/components/ui';
import type { AppTab } from '@/src/components/shell/Sidebar';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onOpenScan: () => void;
  onOpenAdd: () => void;
  onOpenSandbox: () => void;
  onReviewSubscription: (sub: Subscription) => void;
}

interface PaletteItem {
  id: string;
  group: 'Actions' | 'Navigation' | 'Currency' | 'Subscriptions';
  label: string;
  hint: string;
  badge?: string;
  badgeVariant?: 'crimson' | 'emerald' | 'violet' | 'amber' | 'neutral';
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  onClose,
  onNavigateTab,
  onOpenScan,
  onOpenAdd,
  onOpenSandbox,
  onReviewSubscription,
}) => {
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const updateSettings = useSubSlayerStore((s) => s.updateSettings);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const base: PaletteItem[] = [
      {
        id: 'act-scan',
        group: 'Actions',
        label: 'Scan for Vampire Subscriptions',
        hint: 'Run deep audit radar',
        icon: <Radar className="h-4 w-4 text-[#FF6B86]" />,
        run: () => {
          onClose();
          onOpenScan();
        },
      },
      {
        id: 'act-add',
        group: 'Actions',
        label: 'Add New Subscription',
        hint: 'Create recurring plan',
        icon: <Plus className="h-4 w-4 text-[#A78BFA]" />,
        run: () => {
          onClose();
          onOpenAdd();
        },
      },
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        label: 'Go to Command Center',
        hint: 'Overview, charts & score',
        icon: <LayoutDashboard className="h-4 w-4 text-[#22D3EE]" />,
        run: () => {
          onNavigateTab('dashboard');
          onClose();
        },
      },
      {
        id: 'nav-subscriptions',
        group: 'Navigation',
        label: 'Go to Subscriptions Vault',
        hint: 'Filter, reorder & bulk manage',
        icon: <Layers className="h-4 w-4 text-[#A78BFA]" />,
        run: () => {
          onNavigateTab('subscriptions');
          onClose();
        },
      },
      {
        id: 'nav-savings',
        group: 'Navigation',
        label: 'Go to Savings Ledger',
        hint: 'Slayer Rank & recovery history',
        icon: <PiggyBank className="h-4 w-4 text-[#34D399]" />,
        run: () => {
          onNavigateTab('savings');
          onClose();
        },
      },
      {
        id: 'nav-settings',
        group: 'Navigation',
        label: 'Go to Settings',
        hint: 'Profile, currency & alerts',
        icon: <Settings className="h-4 w-4 text-slate-300" />,
        run: () => {
          onNavigateTab('settings');
          onClose();
        },
      },
      {
        id: 'nav-sandbox',
        group: 'Navigation',
        label: 'Open UI Primitive Sandbox',
        hint: 'Interactive design system lab',
        icon: <Terminal className="h-4 w-4 text-[#22D3EE]" />,
        run: () => {
          onClose();
          onOpenSandbox();
        },
      },
    ];

    const currencies: CurrencyCode[] = ['INR', 'USD', 'EUR'];
    for (const c of currencies) {
      base.push({
        id: `cur-${c}`,
        group: 'Currency',
        label: `Switch display currency to ${c}`,
        hint: currency === c ? 'Currently active' : 'Instant live conversion',
        badge: currency === c ? 'Active' : undefined,
        badgeVariant: 'emerald',
        icon: <Globe className="h-4 w-4 text-[#22D3EE]" />,
        run: () => {
          updateSettings({ currency: c });
          onClose();
        },
      });
    }

    for (const sub of subscriptions) {
      base.push({
        id: `sub-${sub.id}`,
        group: 'Subscriptions',
        label: sub.name,
        hint: `${sub.category} · ${formatCurrency(sub.cost, currency)}/${sub.billingCycle}`,
        badge:
          sub.isVampire && sub.status !== 'cancelled' && sub.status !== 'paused'
            ? 'Vampire'
            : sub.status === 'cancelled'
              ? 'Slain'
              : undefined,
        badgeVariant: sub.status === 'cancelled' ? 'emerald' : 'crimson',
        icon:
          sub.isVampire && sub.status !== 'cancelled' ? (
            <Skull className="h-4 w-4 text-[#FF6B86]" />
          ) : (
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: sub.color }}
              aria-hidden="true"
            />
          ),
        run: () => {
          onClose();
          onReviewSubscription(sub);
        },
      });
    }

    return base;
  }, [
    subscriptions,
    currency,
    onClose,
    onNavigateTab,
    onOpenScan,
    onOpenAdd,
    onOpenSandbox,
    onReviewSubscription,
    updateSettings,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 11);
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (idx + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => (idx - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[activeIndex]?.run();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Quick Command"
      description="Jump to any subscription, action, or currency setting."
    >
      <div className="space-y-3" onKeyDown={handleKeyDown}>
        <div className="relative flex items-center rounded-xl bg-[#0B1020] border border-white/15 focus-within:border-[#7C3AED] px-3.5">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a subscription, action, or currency..."
            aria-label="Command palette search"
            className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block rounded-md border border-white/10 bg-[#121A33] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-1 pr-1" role="listbox" aria-label="Command results">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No matching commands or subscriptions.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#7C3AED]/20 border border-[#7C3AED]/45 text-white'
                      : 'border border-transparent text-slate-300 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1020] border border-white/10 shrink-0">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{item.label}</p>
                      <p className="text-xs text-slate-400 truncate">{item.hint}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <Badge variant={item.badgeVariant ?? 'neutral'} size="sm">
                        {item.badge}
                      </Badge>
                    )}
                    <ArrowRight
                      className={`h-3.5 w-3.5 transition-opacity ${
                        selected ? 'opacity-100 text-[#C4B5FD]' : 'opacity-0'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};
