import React, { type ReactNode } from 'react';
import { cn } from '@/src/lib/cn';
import { useCountUp } from '@/src/hooks';
import { Card } from './Card';

export type StatTone = 'default' | 'crimson' | 'emerald' | 'violet' | 'amber' | 'cyan';

export interface StatCardProps {
  label: string;
  value: number;
  decimals?: number;
  formatter?: (animatedValue: number) => string;
  sublabel?: string;
  icon?: ReactNode;
  tone?: StatTone;
  onClick?: () => void;
  className?: string;
}

const TONE_ICON_BG: Record<StatTone, string> = {
  default: 'bg-white/[0.05] text-[#F4F3EE] border-white/20',
  crimson: 'bg-[#D9381E]/15 text-[#FF8C7A] border-[#D9381E]/45',
  emerald: 'bg-[#10D48E]/15 text-[#3CE5A7] border-[#10D48E]/45',
  violet: 'bg-[#1E5BFF]/18 text-[#8BAEFF] border-[#1E5BFF]/45',
  amber: 'bg-[#E3A018]/15 text-[#FBC55B] border-[#E3A018]/45',
  cyan: 'bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/45',
};

const TONE_VALUE_COLOR: Record<StatTone, string> = {
  default: 'text-[#F4F3EE]',
  crimson: 'text-[#FF8C7A]',
  emerald: 'text-[#3CE5A7]',
  violet: 'text-[#F4F3EE]',
  amber: 'text-[#FBC55B]',
  cyan: 'text-[#7DD3FC]',
};

const TONE_BAR_COLOR: Record<StatTone, string> = {
  default: '#F4F3EE',
  crimson: '#D9381E',
  emerald: '#10D48E',
  violet: '#1E5BFF',
  amber: '#E3A018',
  cyan: '#38BDF8',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  decimals = 0,
  formatter,
  sublabel,
  icon,
  tone = 'default',
  onClick,
  className,
}) => {
  const animated = useCountUp(value, { duration: 520, decimals });
  const display = formatter
    ? formatter(animated)
    : animated.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });

  const content = (
    <>
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 truncate">
          {label}
        </span>
        {icon && (
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-none border shrink-0 transition-transform duration-200 group-hover/stat:scale-105',
              TONE_ICON_BG[tone]
            )}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="relative z-10">
        <div
          className={cn(
            'font-[var(--ss-font-display)] tabular-nums text-2xl sm:text-[1.7rem] font-extrabold tracking-tight',
            TONE_VALUE_COLOR[tone]
          )}
        >
          {display}
        </div>
        {sublabel && (
          <p className="mt-1.5 text-xs text-zinc-400 truncate">{sublabel}</p>
        )}
      </div>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-85"
        style={{ backgroundColor: TONE_BAR_COLOR[tone] }}
      />
    </>
  );

  if (onClick) {
    return (
      <Card
        interactive
        className={cn(
          'group/stat flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform',
          className
        )}
      >
        <button
          type="button"
          onClick={onClick}
          className="flex flex-col justify-between gap-4 w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E5BFF]"
        >
          {content}
        </button>
      </Card>
    );
  }

  return (
    <Card
      interactive
      className={cn(
        'group/stat flex flex-col justify-between gap-4 hover:-translate-y-0.5',
        className
      )}
    >
      {content}
    </Card>
  );
};
