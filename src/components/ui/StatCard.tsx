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
  default: 'bg-white/[0.07] text-slate-200 border-white/10',
  crimson: 'bg-[#FF2D55]/15 text-[#FF6B86] border-[#FF2D55]/25',
  emerald: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/25',
  violet: 'bg-[#7C3AED]/18 text-[#A78BFA] border-[#7C3AED]/30',
  amber: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/25',
  cyan: 'bg-[#22D3EE]/15 text-[#67E8F9] border-[#22D3EE]/25',
};

const TONE_VALUE_COLOR: Record<StatTone, string> = {
  default: 'text-white',
  crimson: 'text-[#FF6B86]',
  emerald: 'text-[#34D399]',
  violet: 'text-white',
  amber: 'text-[#FBBF24]',
  cyan: 'text-[#67E8F9]',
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
        <span className="text-xs font-medium text-slate-400 truncate">{label}</span>
        {icon && (
          <div
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-xl border shrink-0 transition-transform duration-200 group-hover/stat:scale-110 group-hover/stat:-rotate-6',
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
            'font-mono tabular-nums text-2xl font-semibold tracking-tight',
            TONE_VALUE_COLOR[tone]
          )}
        >
          {display}
        </div>
        {sublabel && (
          <p className="mt-1 text-xs text-slate-400 truncate">{sublabel}</p>
        )}
      </div>
    </>
  );

  if (onClick) {
    return (
      <Card
        interactive
        className={cn(
          'group/stat flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-transform',
          className
        )}
      >
        <button
          type="button"
          onClick={onClick}
          className="flex flex-col justify-between gap-3 w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] rounded-lg"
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
        'group/stat flex flex-col justify-between gap-3 hover:-translate-y-0.5',
        className
      )}
    >
      {content}
    </Card>
  );
};
