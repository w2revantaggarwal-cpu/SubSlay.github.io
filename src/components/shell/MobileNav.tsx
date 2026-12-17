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
      className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/15 bg-black/95 px-2 py-1"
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
                'relative overflow-hidden flex flex-col items-center justify-center gap-0.5 py-2 rounded-none font-mono text-[10px] uppercase tracking-[0.1em] font-medium cursor-pointer transition-colors active:scale-[0.98]',
                isActive ? 'text-[#F4F3EE]' : 'text-zinc-400'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="app-nav-mobile-indicator"
                  transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                  className="absolute inset-0 rounded-none bg-[#12151E] border border-white/25 border-t-2 border-t-[#1E5BFF]"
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
