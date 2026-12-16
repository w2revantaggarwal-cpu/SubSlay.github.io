import React from 'react';
import { PiggyBank, Plus, Radar, Search } from 'lucide-react';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useRipple } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { calculateSavingsSummary } from '@/src/utils/calculations';
import { SubSlayerLogo } from '@/src/components/SubSlayerLogo';
import { Badge, Button } from '@/src/components/ui';
import { RippleLayer } from '@/src/components/ui/RippleLayer';
import type { AppTab } from './Sidebar';

interface TopBarProps {
  activeTab: AppTab;
  onOpenScan: () => void;
  onOpenAdd: () => void;
  onOpenCommandPalette: () => void;
  onSelectTab: (tab: AppTab) => void;
  onBackToLanding: () => void;
}

const TAB_TITLES: Record<AppTab, string> = {
  dashboard: 'Command Center',
  subscriptions: 'Subscriptions',
  savings: 'Savings Ledger',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onOpenScan,
  onOpenAdd,
  onOpenCommandPalette,
  onSelectTab,
  onBackToLanding,
}) => {
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const savingsHistory = useSubSlayerStore((s) => s.savingsHistory);
  const currency = useSubSlayerStore((s) => s.settings.currency);
  const { ripples, triggerRipple } = useRipple();

  const savings = calculateSavingsSummary(subscriptions, savingsHistory);

  return (
    <header className="sticky top-0 z-20 h-14 md:h-16 border-b border-white/[0.08] bg-[#070A14]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onBackToLanding();
          }}
          className="md:hidden relative overflow-hidden flex items-center shrink-0 cursor-pointer rounded-lg p-0.5 hover:scale-105 active:scale-95 transition-transform"
          aria-label="Back to SubSlayer home"
        >
          <RippleLayer ripples={ripples} />
          <SubSlayerLogo size="sm" showWordmark={false} className="relative z-10" />
        </button>
        <h1 className="text-sm sm:text-lg font-semibold text-white tracking-tight truncate">
          {TAB_TITLES[activeTab]}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onOpenCommandPalette();
          }}
          aria-label="Open command palette"
          className="hidden lg:inline-flex relative overflow-hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0B1020]/75 hover:border-white/25 hover:bg-[#121A33] px-3 py-1.5 text-xs text-slate-300 transition-all cursor-pointer active:scale-[0.97] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
        >
          <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
          <Search className="h-3.5 w-3.5 text-slate-400 relative z-10" />
          <span className="relative z-10">Quick Find</span>
          <kbd className="relative z-10 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onSelectTab('savings');
          }}
          className="relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-full hover:-translate-y-[2px] hover:scale-[1.02] active:scale-[0.97] transition-transform"
          title="View total annualized savings"
        >
          <RippleLayer ripples={ripples} colorClassName="bg-[#10B981]/30" />
          <Badge
            variant="emerald"
            size="md"
            icon={<PiggyBank className="h-3.5 w-3.5" />}
            className="font-mono tabular-nums"
          >
            <span className="hidden sm:inline">Saved </span>
            {formatCurrency(savings.allTime, currency)}
          </Badge>
        </button>

        <Button
          size="sm"
          variant="outline"
          leftIcon={<Radar className="h-3.5 w-3.5 text-[#FF6B86]" />}
          onClick={onOpenScan}
          className="hidden sm:inline-flex"
        >
          Scan Vampires
        </Button>

        <Button
          size="sm"
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={onOpenAdd}
        >
          <span className="hidden sm:inline">Add Subscription</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
    </header>
  );
};
