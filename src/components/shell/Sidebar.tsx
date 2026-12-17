import React from 'react';
import {
  LayoutDashboard,
  Layers,
  PiggyBank,
  Radar,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useSubSlayerStore } from '@/src/store/useSubSlayerStore';
import { useRipple } from '@/src/hooks';
import { SubSlayerLogo } from '@/src/components/SubSlayerLogo';
import { Button, Tabs } from '@/src/components/ui';
import { RippleLayer } from '@/src/components/ui/RippleLayer';

export type AppTab = 'dashboard' | 'subscriptions' | 'savings' | 'settings';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenScan: () => void;
  onBackToLanding: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenScan,
  onBackToLanding,
}) => {
  const userName = useSubSlayerStore((s) => s.settings.userName);
  const subscriptions = useSubSlayerStore((s) => s.subscriptions);
  const { ripples, triggerRipple } = useRipple();

  const activeCount = subscriptions.filter(
    (s) => s.status === 'active' || s.status === 'trial'
  ).length;
  const vampireCount = subscriptions.filter(
    (s) => (s.status === 'active' || s.status === 'trial') && s.isVampire
  ).length;

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-20 border-r border-white/15 bg-black">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/15">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onBackToLanding();
          }}
          className="relative overflow-hidden flex items-center text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF] px-1 py-1 transition-opacity hover:opacity-85"
        >
          <RippleLayer ripples={ripples} />
          <SubSlayerLogo size="sm" className="relative z-10 text-base" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <Tabs
          orientation="vertical"
          layoutIdPrefix="app-nav"
          activeTab={activeTab}
          onChange={(id) => onSelectTab(id as AppTab)}
          items={[
            {
              id: 'dashboard',
              label: 'Dashboard',
              icon: <LayoutDashboard className="h-4 w-4" />,
            },
            {
              id: 'subscriptions',
              label: 'Subscriptions',
              count: activeCount,
              icon: <Layers className="h-4 w-4" />,
            },
            {
              id: 'savings',
              label: 'Savings',
              icon: <PiggyBank className="h-4 w-4" />,
            },
            {
              id: 'settings',
              label: 'Settings',
              icon: <SettingsIcon className="h-4 w-4" />,
            },
          ]}
        />

        <div className="border border-white/15 bg-[#0B0C10] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
              Vampire Audit
            </span>
            <span className="font-mono tabular-nums text-[11px] font-semibold text-[#FF8C7A]">
              {vampireCount} flagged
            </span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Run a deep scan to catch forgotten trials and silent renewals.
          </p>
          <Button
            size="sm"
            variant="danger"
            className="w-full"
            leftIcon={<Radar className="h-3.5 w-3.5" />}
            onClick={onOpenScan}
          >
            Scan Vampires
          </Button>
        </div>
      </div>

      <div className="p-4 border-t border-white/15">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onSelectTab('settings');
          }}
          className="relative overflow-hidden w-full flex items-center gap-3 border border-transparent hover:border-white/15 px-2.5 py-2 hover:bg-[#0E1016] transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]"
        >
          <RippleLayer ripples={ripples} />
          <div className="flex h-9 w-9 items-center justify-center rounded-none bg-[#1E5BFF]/18 border border-[#1E5BFF]/55 font-mono text-xs font-bold text-[#8BAEFF] shrink-0">
            {initials || 'SS'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#F4F3EE] truncate">{userName}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-400 truncate">
              Personal Ledger
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};
