import React, { useEffect, useState } from 'react';
import { PiggyBank, Plus, Radar, Search, Volume2, VolumeX } from 'lucide-react';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useRipple } from '@/src/hooks';
import { formatCurrency } from '@/src/utils/currency';
import { calculateSavingsSummary } from '@/src/utils/calculations';
import { soundEngine } from '@/src/utils/sound';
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
  const [soundOn, setSoundOn] = useState(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe(setSoundOn);
  }, []);

  const savings = calculateSavingsSummary(subscriptions, savingsHistory);

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-white/15 bg-black/95 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onBackToLanding();
          }}
          className="md:hidden relative overflow-hidden flex items-center shrink-0 cursor-pointer rounded-none p-0.5 transition-opacity hover:opacity-80"
          aria-label="Back to SubSlayer home"
        >
          <RippleLayer ripples={ripples} />
          <SubSlayerLogo size="sm" showWordmark={false} className="relative z-10" />
        </button>
        <h1 className="font-[var(--ss-font-display)] text-base sm:text-xl font-bold text-[#F4F3EE] tracking-tight truncate">
          {TAB_TITLES[activeTab]}
        </h1>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => soundEngine.toggle()}
          aria-label={soundOn ? 'Mute tactile sound effects' : 'Enable tactile sound effects'}
          title={soundOn ? 'Sound On' : 'Sound Off'}
          className="inline-flex items-center justify-center h-9 w-9 rounded-none border border-white/15 bg-[#08090B] hover:border-white/35 hover:bg-[#12151E] text-zinc-300 hover:text-[#F4F3EE] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]"
        >
          {soundOn ? (
            <Volume2 className="h-3.5 w-3.5 text-[#10D48E]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            soundEngine.playClick();
            onOpenCommandPalette();
          }}
          aria-label="Open command palette"
          className="inline-flex relative overflow-hidden items-center justify-center gap-2 rounded-none border border-white/15 bg-[#08090B] hover:border-white/35 hover:bg-[#12151E] h-9 w-9 lg:w-auto lg:px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]"
        >
          <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
          <Search className="h-3.5 w-3.5 text-zinc-400 relative z-10" />
          <span className="hidden lg:inline relative z-10">Quick Find</span>
          <kbd className="hidden lg:inline relative z-10 border border-white/15 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            soundEngine.playClick();
            onSelectTab('savings');
          }}
          className="relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10D48E] rounded-none transition-transform hover:-translate-y-[1px]"
          title="View total annualized savings"
        >
          <RippleLayer ripples={ripples} colorClassName="bg-[#10D48E]/30" />
          <Badge
            variant="emerald"
            size="md"
            icon={<PiggyBank className="h-3.5 w-3.5" />}
            className="font-mono tabular-nums h-9 px-3"
          >
            <span className="hidden sm:inline">Saved </span>
            {formatCurrency(savings.allTime, currency)}
          </Badge>
        </button>

        <Button
          size="sm"
          variant="secondary"
          onClick={onOpenScan}
          aria-label="Scan Vampires"
          className="w-9 px-0 sm:w-auto sm:px-3.5"
        >
          <Radar className="h-3.5 w-3.5 text-[#D9381E] shrink-0" />
          <span className="hidden sm:inline sm:ml-1.5">Scan Vampires</span>
        </Button>

        <Button
          size="sm"
          variant="bone"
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
