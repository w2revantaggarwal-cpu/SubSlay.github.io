import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/src/lib/cn';
import { SPRINGS } from '@/src/lib/motion';
import { useReducedMotion, useRipple } from '@/src/hooks';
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
          : 'inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B1020]/80 border border-white/[0.08]',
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
              onChange(item.id);
            }}
            className={cn(
              'group relative overflow-hidden inline-flex items-center gap-2 font-medium whitespace-nowrap shrink-0 cursor-pointer select-none',
              'transition-[color,transform] duration-[var(--duration-micro)] hover:-translate-y-[1px] active:scale-[0.97]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]',
              orientation === 'vertical'
                ? 'w-full justify-start px-3.5 py-2.5 rounded-xl text-sm'
                : size === 'sm'
                  ? 'px-3 py-1.5 rounded-lg text-xs'
                  : 'px-3.5 py-2 rounded-lg text-sm',
              isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={indicatorLayoutId}
                transition={reducedMotion ? { duration: 0 } : SPRINGS.snappy}
                className={cn(
                  'absolute inset-0 rounded-lg border',
                  orientation === 'vertical'
                    ? 'rounded-xl bg-[#121A33]/95 border-white/15 shadow-[0_8px_20px_-8px_rgba(124,58,237,0.45)]'
                    : 'bg-[#121A33] border-white/15 shadow-sm'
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
                  'relative z-10 font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md leading-none',
                  isActive
                    ? 'bg-[#7C3AED]/25 text-[#C4B5FD]'
                    : 'bg-white/[0.06] text-slate-400'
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
