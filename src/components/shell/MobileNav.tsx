import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Layers, PiggyBank, Settings } from 'lucide-react';
import { cn } from '@/src/lib/cn';
import { SPRINGS } from '@/src/lib/motion';
import { useReducedMotion, useRipple } from '@/src/hooks';
import { RippleLayer } from '@/src/components/ui/RippleLayer';
import type { AppTab } from './Sidebar';

interface MobileNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const ITEMS: { id: AppTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'subscriptions', label: 'Subs', icon: <Layers className="h-4 w-4" /> },
  { id: 'savings', label: 'Savings', icon: <PiggyBank className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, onSelectTab }) => {
  const reducedMotion = useReducedMotion();
  const { ripples, triggerRipple } = useRipple();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/[0.08] bg-[#0B1020]/90 backdrop-blur-xl px-2 py-1"
    >
      <div className="grid grid-cols-4 gap-1">
        {ITEMS.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                triggerRipple(e);
                onSelectTab(item.id);
              }}
              className={cn(
                'relative overflow-hidden flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[11px] font-medium cursor-pointer transition-all active:scale-[0.97]',
                isActive ? 'text-white' : 'text-slate-400'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="app-nav-mobile-indicator"
                  transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                  className="absolute inset-0 rounded-xl bg-[#121A33] border border-white/15"
                  aria-hidden="true"
                />
              )}
              <RippleLayer ripples={ripples} colorClassName="bg-white/15" />
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
