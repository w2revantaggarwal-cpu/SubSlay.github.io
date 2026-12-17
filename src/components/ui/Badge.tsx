import React, { type HTMLAttributes } from 'react';
import { cn } from '@/src/lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'crimson'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'cyan'
  | 'magenta';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-white/[0.04] text-zinc-300 border-white/20',
  crimson: 'bg-[#D9381E]/18 text-[#FF8C7A] border-[#D9381E]/55',
  emerald: 'bg-[#10D48E]/15 text-[#3CE5A7] border-[#10D48E]/45',
  violet: 'bg-[#1E5BFF]/18 text-[#8BAEFF] border-[#1E5BFF]/55',
  amber: 'bg-[#E3A018]/18 text-[#FBC55B] border-[#E3A018]/55',
  cyan: 'bg-[#38BDF8]/15 text-[#7DD3FC] border-[#38BDF8]/45',
  magenta: 'bg-[#F472B6]/15 text-[#F9A8D4] border-[#F472B6]/45',
};

const SIZE_CLASSES = {
  sm: 'px-2 py-1 text-[10px] gap-1',
  md: 'px-2.5 py-1 text-[11px] gap-1.5',
} as const;

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'sm',
  icon,
  className,
  children,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center font-mono uppercase tracking-[0.11em] font-medium rounded-none border whitespace-nowrap shrink-0 leading-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
