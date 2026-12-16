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
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-20 border-r border-white/[0.08] bg-[#0B1020]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onBackToLanding();
          }}
          className="relative overflow-hidden flex items-center text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-lg px-1 py-1 hover:-translate-y-[1px] active:scale-[0.97] transition-transform"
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

        <div className="glass-panel rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Vampire Audit</span>
            <span className="font-mono tabular-nums text-xs font-semibold text-[#FF6B86]">
              {vampireCount} flagged
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Run a deep scan to catch forgotten trials and silent renewals.
          </p>
          <Button
            size="sm"
            variant="danger"
            className="w-full"
            leftIcon={<Radar className="h-3.5 w-3.5" />}
            onClick={onOpenScan}
          >
            Scan for Vampires
          </Button>
        </div>
      </div>

      <div className="p-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={(e) => {
            triggerRipple(e);
            onSelectTab('settings');
          }}
          className="relative overflow-hidden w-full flex items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-white/[0.05] hover:-translate-y-[1px] active:scale-[0.98] transition-all text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
        >
          <RippleLayer ripples={ripples} />
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED]/20 border border-[#7C3AED]/35 text-xs font-bold text-[#C4B5FD] shrink-0">
            {initials || 'SS'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-slate-400 truncate">Personal Ledger</p>
          </div>
        </button>
      </div>
    </aside>
  );
};
