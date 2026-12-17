import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { SPRINGS } from '@/src/lib/motion';
import { useReducedMotion, useRipple } from '@/src/hooks';
import { soundEngine } from '@/src/utils/sound';
import { RippleLayer } from './RippleLayer';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  layoutIdPrefix?: string;
  size?: 'sm' | 'md';
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeTab,
  onChange,
  layoutIdPrefix = 'tabs',
  size = 'md',
  orientation = 'horizontal',
  className,
}) => {
  const reducedMotion = useReducedMotion();
  const { ripples, triggerRipple } = useRipple();
  const indicatorLayoutId = `${layoutIdPrefix}-active-indicator`;

  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      className={cn(
        orientation === 'vertical'
          ? 'flex flex-col gap-1 w-full'
          : 'inline-flex flex-wrap items-center gap-1 p-1 rounded-none bg-[#090A0D] border border-white/15',
        className
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeTab;

        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={(e) => {
              triggerRipple(e);
              soundEngine.playClick();
              onChange(item.id);
            }}
            className={cn(
              'group relative overflow-hidden inline-flex items-center gap-2.5 font-mono uppercase tracking-[0.11em] font-medium whitespace-nowrap shrink-0 cursor-pointer select-none',
              'transition-[color,transform] duration-[var(--duration-micro)] active:scale-[0.98]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]',
              orientation === 'vertical'
                ? 'w-full justify-start px-3.5 py-2.5 rounded-none text-xs'
                : size === 'sm'
                  ? 'px-3 py-1.5 rounded-none text-[11px]'
                  : 'px-3.5 py-2 rounded-none text-xs',
              isActive ? 'text-[#F4F3EE]' : 'text-zinc-400 hover:text-[#F4F3EE]'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={indicatorLayoutId}
                transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                className={cn(
                  'absolute inset-0 rounded-none border',
                  orientation === 'vertical'
                    ? 'bg-[#12151E] border-white/25 border-l-2 border-l-[#1E5BFF]'
                    : 'bg-[#141720] border-white/30'
                )}
                aria-hidden="true"
              />
            )}

            <RippleLayer ripples={ripples} colorClassName="bg-white/15" />

            {item.icon && (
              <span className="relative z-10 shrink-0 transition-transform duration-150 group-hover:scale-110">
                {item.icon}
              </span>
            )}
            <span className="relative z-10">{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'relative z-10 font-mono tabular-nums text-[10px] px-1.5 py-0.5 rounded-none border leading-none ml-auto',
                  isActive
                    ? 'bg-[#1E5BFF]/20 border-[#1E5BFF]/50 text-[#9DB8FF]'
                    : 'bg-white/[0.04] border-white/10 text-zinc-400'
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
